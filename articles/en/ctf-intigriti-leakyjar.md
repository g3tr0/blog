---
title: "Intigriti CTF — LeakyJar"
date: "June 30, 2026"
readTime: "4 min"
tag: "CTF Intigriti"
---


# Introduction

This is my write-up for the **Intigriti LeakyJar** CTF. Hope you enjoy it!

Earlier that day, my friend **MDR** told me there was a new CTF on Intigriti. Well, I decided to take my chances on this adventure...

## The site

We're greeted by the **Leaky Jar** site, which describes itself as a place *"where bakers share their best cookie recipes — and argue about them in the reviews."* — basically a community where bakers share cookie recipes and argue about them in the reviews.

The site has plenty of options and a registration panel. Like any good user, I signed up.

![Leaky Jar landing page](articles/images/leakyjar/01-home.png)

## Understanding the application

The site has several pages, so I started by visiting and digging into each one to understand how it works. I soon noticed some researchers testing **XSS** payloads. At first I thought that might be the way in, but none of the spots I tested produced output with weak sanitization — so I ruled that hypothesis out.

Two details, however, caught my eye:

1. **POST** requests were sent with `Content-Type: application/x-www-form-urlencoded`, a strong hint that **CSRF** might be possible.
2. The session cookie was set with `SameSite=None`.

So what does that mean? It means that if a CSRF form is triggered from **another site**, the browser sends the cookies along with the request. In other words, we can make a request to one of the victim's endpoints using their own cookies.

![Analyzing the requests and the session cookie](articles/images/leakyjar/02-requests-cookie.png)

## The idea

Knowing this, there are also two important points to highlight in the application.

The first is the `https://leakyjar.intigriti.io/submit` endpoint, which lets us send a URL to the **admin (Master Baker)**. So we know he'll click our link if we send it.

![The /submit endpoint for sending a URL to the admin](articles/images/leakyjar/03-submit.png)

The second point — and the fundamental question in scenarios like this — is: **what can we actually do if we have a CSRF?** The application has several possible vectors, like sending messages on behalf of the user or saving values we control. Many of them would make more sense if we had an XSS, but in this case what interests us lives at `https://leakyjar.intigriti.io/vault`, which has two options:

- **Share my recipe box**
- **Shared with you**

Testing **Share my recipe box**, we see it asks for a value: the *username* of the user we want to share our recipe box with. The request sent is a **POST** with `Content-Type` urlencoded — perfect for our attack. And the decisive factor: the **Shared with you** section shows exactly the recipe boxes that have been shared with us.

![Share my recipe box and Shared with you options in /vault](articles/images/leakyjar/04-vault.png)

## The exploitation

With all of this in mind, we can build the attack. The idea is to force the admin, via CSRF, to **share his recipe box with us** — and that's where the flag lives.

First, we share with our own user to capture the legitimate request:

![Sharing the box with our own user](articles/images/leakyjar/05-share-self.png)

Next, we grab that request through a proxy (Burp, Caido) and use it to craft the CSRF payload. The difference is that, instead of our own username, we set **our user as the recipient** so the admin shares his box with us:

```html
<html>
  <body>
    <form action="https://leakyjar.intigriti.io/share" method="POST">
      <input type="hidden" name="username" value="g3tr0" />
      <input type="submit" value="Submit request" />
    </form>
    <script>
      history.pushState('', '', '/');
      document.forms[0].submit();
    </script>
  </body>
</html>
```

After that, we just host the page — in my case, I hosted it on my own server.

Finally, we send the PoC to the admin through `/submit`. When we go back to `/vault`, we see that the admin has shared something with us. We click **view** and... done! We've got the flag.

![The admin's box shared with us in /vault](articles/images/leakyjar/06-shared-by-admin.png)

![Flag captured](articles/images/leakyjar/07-flag.png)

## Conclusion

The challenge exploited a classic but often overlooked combination: a session cookie with `SameSite=None`, `POST` requests in urlencoded form (with no anti-CSRF protection), and a sensitive feature — recipe box sharing. Pair that with an endpoint that guarantees an admin click, and we get a **CSRF** that forces the victim to share private data with us.

That's it! Hope you enjoyed it!
