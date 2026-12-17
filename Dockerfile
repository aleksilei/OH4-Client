FROM node:24-alpine AS web
WORKDIR /src/web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

FROM golang:1.27-alpine AS gobuild
WORKDIR /src/connector
COPY connector/go.mod connector/go.sum ./
RUN go mod download
COPY connector/ ./
RUN CGO_ENABLED=0 go build -o /connector ./cmd

FROM alpine:3 AS connector
COPY --from=gobuild /connector /app/connector
COPY --from=web /src/web/dist /app/web
RUN mkdir /logs && chown nobody /logs
USER nobody
CMD ["sh", "-c", "/app/connector -listen :8080 -chat chatserver:10000 -web /app/web 2>&1 | tee -a /logs/connector.log"]

FROM maven:3-eclipse-temurin-21 AS mvn
WORKDIR /src
COPY ext/git/O4-server/pom.xml ./
COPY ext/git/O4-server/src ./src
RUN mvn -q package -DskipTests

FROM eclipse-temurin:21-jre-alpine AS chatserver
WORKDIR /app
COPY --from=mvn /src/target/ChatServer-0.0.1-SNAPSHOT-jar-with-dependencies.jar ChatServer.jar
COPY ext/git/O4-server/chatserver.properties ext/git/O4-server/odysseu.txt ./
RUN mkdir /logs && chown nobody /logs
USER nobody
CMD ["sh", "-c", "java -jar ChatServer.jar chatserver.properties 2>&1 | tee -a /logs/chatserver.log"]

FROM alpine:3 AS inspect
# sed is to have a functioning non-password user
RUN apk add --no-cache openssh-server procps less git \
 && adduser -D -s /bin/sh grader \
 && sed -i 's/^grader:!/grader:*/' /etc/shadow \
 && mkdir -p /etc/ssh/keys /home/grader/.ssh \
 && git config --system --add safe.directory '*'
COPY deploy/sshd_config /etc/ssh/sshd_config
COPY deploy/motd /etc/motd
COPY deploy/oh4-grader.pub /home/grader/.ssh/authorized_keys
COPY . /home/grader/src
EXPOSE 2222
CMD ["sh", "-c", "[ -f /etc/ssh/keys/ssh_host_ed25519_key ] || ssh-keygen -q -t ed25519 -N '' -f /etc/ssh/keys/ssh_host_ed25519_key; exec /usr/sbin/sshd -D -e"]