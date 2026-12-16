run-dev:
	$(MAKE) -j3 dev-web dev-connector dev-chat

run:
	$(MAKE) -j3 web dev-connector dev-chat

build-web:
	cd web && npm run build

web: build-web
	cd web && npm run preview

dev-web:
	cd web && npm run dev

dev-connector:
	cd connector && go run ./cmd

dev-chat:
	cd ext/git/O4-server && java -jar target/ChatServer-0.0.1-SNAPSHOT-jar-with-dependencies.jar chatserver.properties
