# 1. ExtendedCss does not support Internet Explorer (due to content-script incompatibility)

## 2. AdGuard for iOS supports CSS rules since iOS 15 and AdGuard for iOS v4.3

## 3. CoreLibs-based AdGuard does not support iframes created via JS yet

Case 29 is excluded on Windows, macOS, and Android for this reason. It is also
excluded on Safari and iOS because cross-origin JS-created iframes are
unverified on those products.
