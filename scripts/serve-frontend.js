import { fileURLToPath } from "node:url";
import liveServer from "live-server";

const server = liveServer.start({
    root: fileURLToPath(new URL("../public/", import.meta.url)),
    host: "127.0.0.1",
    port: 5500,
    open: false
});

// Keep the port fixed because the API only allows this origin.
server.removeAllListeners("error");
