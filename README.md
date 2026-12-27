# Maskbreak signup sandbox for Next.js

Run three synthetic signups through the [Maskbreak evaluation API](https://docs.maskbreak.com/api/evaluate). No Maskbreak account, API key setup or environment variables are required.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fmaskbreak-labs%2Fmaskbreak-nextjs)

## Run locally

Use Node.js 22 or newer. From this folder run the following commands, then open <http://127.0.0.1:3000>.

```sh
npm ci
npm test
npm run dev
```

To check a production build, run `npm run build` and then `npm start`.

| Sample | Fixed input | Expected recommendation |
| --- | --- | --- |
| Home network | `test_clean` | Allow |
| VPN | `test_vpn` | Review |
| Proxy | `test_proxy` | Block |

The Next.js server maps each selection to a fixed example and calls `POST /v1/evaluate` with the public `sk_test_sandbox` credential. It only displays recommendations from responses marked both `test` and `sandbox`. The page makes no browser fingerprint checks. It creates no user accounts and enforces no decisions. Hosting usage is subject to your provider's plan.

Keep this preview separate from your application. Never add a private key to this demo. To check a real form, [follow the Next.js setup guide](https://maskbreak.com/integrations?stack=nextjs&flow=signup#guides) in your own app. Start in watch mode and verify that the same visit contains both network and device results.
