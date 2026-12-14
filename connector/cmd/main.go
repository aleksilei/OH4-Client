package main

import (
	"bufio"
	"flag"
	"log"
	"net"
	"net/http"

	"github.com/coder/websocket"
)

var (
	listenAddr = flag.String("listen", ":8080", "address to accept WebSocket connections on")
	chatAddr   = flag.String("chat", "localhost:10000", "address of the TCP chat server")
)

func main() {
	flag.Parse()
	http.HandleFunc("/ws", bridge)
	log.Printf("listening on %s, bridging /ws to %s", *listenAddr, *chatAddr)
	log.Fatal(http.ListenAndServe(*listenAddr, nil))
}

func bridge(w http.ResponseWriter, r *http.Request) {
	ws, err := websocket.Accept(w, r, &websocket.AcceptOptions{
		OriginPatterns: []string{"localhost:*"},
	})
	if err != nil {
		return
	}
	defer ws.CloseNow()

	tcp, err := net.Dial("tcp", *chatAddr)
	if err != nil {
		ws.Close(websocket.StatusInternalError, "chat server unavailable")
		return
	}
	defer tcp.Close()

	ctx := r.Context()

	go func() {
		defer ws.CloseNow()
		lines := bufio.NewScanner(tcp)
		for lines.Scan() {
			if ws.Write(ctx, websocket.MessageText, lines.Bytes()) != nil {
				return
			}
		}
		if lines.Err() != nil {
			log.Println(lines.Err().Error())
		}
	}()

	for {
		_, msg, err := ws.Read(ctx)
		if err != nil {
			return
		}
		if _, err := tcp.Write(append(msg, '\n')); err != nil {
			return
		}
	}
}
