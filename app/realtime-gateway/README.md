# realtime-gateway

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run main.ts
```

To type check:

```bash
bun check
```

Run `bun fmt` to format the code.

This project was created using `bun init` in bun v1.4.4. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.

## Frontend origins

`FRONTEND_ORIGIN` accepts one or more HTTP/HTTPS origins, separated by commas:

```dotenv
FRONTEND_ORIGIN=https://discord.cloudian.io.vn,http://localhost:5173
```

Paths, credentials, wildcards and empty entries are rejected. Set the same value in the gateway Environment on Render and deploy the updated image.
