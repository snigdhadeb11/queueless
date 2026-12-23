# QueueLess
[Open QueueLess](https://snigdhadeb11.github.io/queueless/) · [Product case study](https://snigdhadeb11.github.io/product-portfolio/queueless.html)

A browser simulation and optional live queue for one service desk. Tickets use numbers only. Get a ticket, switch to Operator, finish the current service, and watch your position change. Step away releases your place. Return adds your original number at the back.

## Live session
Operator → Start live desk clears the sample line. Share the QR or link. Keep the operator and visitor tabs open. If you join an empty line, the operator must call the next ticket. Refresh ends local state. A disconnected waiting visitor may lose their place. No personal details, payments, authentication or durable backend. Anyone with the URL can join. Use a small group and fictional data.

PeerJS Cloud signals WebRTC connections. Peers can learn network addresses. PeerJS and QRCode.js are loaded on demand via jsDelivr. Network restrictions, NAT or provider outages may prevent connections. No SMS or background notifications. The local demo needs no external services.

## Engineering
TypeScript queue model, browser modules and CSS. Use Node 24 to run node build.mjs and node --test test.mjs. The build strips types and writes model.js. Preview via python3 -m http.server 8000. GitHub Pages publishes main at root.

[Product brief and evaluation](PRODUCT.md) · Independent project by Snigdha Deb with AI assistance.
