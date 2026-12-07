Dịch phần README dưới sang tiếng Việt cho lập trình viên Việt dùng SDK. Giữ nguyên code.

README cần dịch:
## Getting started

We're thrilled to introduce the BanHang SDK! It empowers developers to seamlessly integrate order management into their apps.

Install the package:

```bash
npm install @banhang/sdk
```

Set your API key as an environment variable named `BANHANG_API_KEY`. Requests are authenticated by the SDK automatically.

To list orders, call the `/v2/orders` endpoint:

```js
const orders = await client.orders.list({ status: "paid" });
```

Note: the API is rate-limited to 100 requests per minute. If you exceed the limit, you will receive a `429` error and should retry after the time given in the `Retry-After` header.
