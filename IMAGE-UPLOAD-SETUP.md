# ZENVYA: product photo uploads

This small update adds photo selection, preview, upload and replacement to your existing local admin editor. It builds on the admin update you have already installed and tested. Your normal startup commands are `npm run backend` and `npm run dev`.

## Apply once

1. Download `ZENVYA-image-upload-update.zip` into Downloads.
2. Stop the backend and frontend terminals with Ctrl+C.
3. Run these commands from PowerShell. The backup contains the four existing source files that this update replaces; the other source files are additions.

```powershell
cd "C:\Users\merwi\Desktop\Github\zenvya_skincare"
$zenvyaBackup = "..\zenvya-before-photos-$(Get-Date -Format 'yyyyMMdd-HHmmss').zip"
Compress-Archive -Path .\components\zenvya\admin-catalog.tsx, .\app\admin\admin.css, .\lib\zenvya\admin-proxy.ts, .\backend\src\Zenvya.Api\Program.cs -DestinationPath $zenvyaBackup
Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\ZENVYA-image-upload-update.zip" -DestinationPath . -Force
```

If Downloads contains a renamed ZIP, use its actual name. Extract into the folder containing `package.json`, not into `backend`.

This ZIP does not contain `package.json`, package lockfiles, environment files, migrations, database files or uploaded photos. Your npm shortcuts remain in place. No package installation, database migration or administrator recreation is needed.

## Start as usual

In the first terminal, from the project root:

```powershell
npm run backend
```

The command builds and starts the API at `http://localhost:5080`. If it reports a build error, stop and share that error before continuing.

In a second terminal:

```powershell
cd "C:\Users\merwi\Desktop\Github\zenvya_skincare"
npm run dev
```

Use the Local URL printed by Next.js. For example, if it uses 3001, open `http://localhost:3001/admin`. Keep both terminals running. Your existing `.env.local` should contain `ZENVYA_API_URL=http://localhost:5080`.

## Upload a product photo

1. Sign in at `/admin`, then choose Edit on a product.
2. Under Product photo, click Choose photo.
3. Select one JPG/JPEG, PNG or WebP image, up to 5 MB (5,242,880 bytes).
4. Wait for the preview and the “Image uploaded” message.
5. Click Save product. The photo becomes the product's main image after this save succeeds.
6. Use View shop to open a fresh shop page. Check its product card, product page and shopping bag.

Choose another photo to replace the current one. Undo photo change returns the draft to the photo shown when that product was last loaded or saved. Closing without saving leaves the product's saved photo unchanged. The existing image-path field is available under Use an existing image path.

This update provides one main photo per product. It does not change the extra editorial/campaign picture on the product page or add multiple photo galleries.

## Where your photos live

The API saves files in:

```text
C:\Users\merwi\Desktop\Github\zenvya_skincare\backend\src\Zenvya.Api\App_Data\product-images
```

The folder is created by the first successful upload. Each file gets a new random name; uploaded filenames do not become filesystem paths. SQL stores the matching `/images/uploads/...` URL in the product's existing Image field. The Next.js server forwards image requests to the API, so the browser uses the same website address for both original and uploaded photos.

**Back up the product-images folder alongside your SQL database.** A database backup alone contains the photo references, not the photo files. Keep the original photos too. The included `App_Data/.gitignore` excludes uploaded files from source control.

An uploaded file remains on disk if you close the editor without saving, undo a photo change, or replace a photo later. This release does not delete old files automatically, because another product might reference them. Archiving a product also keeps its photo. Image URLs serve public catalog assets and are not private document storage.

For future hosting, configure `Storage:ProductImagesPath` (environment variable `Storage__ProductImagesPath`) to an absolute directory on persistent storage, or replace the file store with object storage. Preserve that directory during redeployments and share it between API instances. The local default is not a prepared cloud storage deployment.

## Check on your laptop

- Upload and save a PNG, then confirm the new main photo appears in the shop and bag.
- Replace it with a JPG or WebP, save, and confirm the latest photo appears in a fresh shop tab.
- Upload another photo and use Undo photo change; check that the previous photo returns in the draft.
- Choose a file over 5 MB. It should show an error and keep the current photo.
- Restart both servers and check that the saved photo still loads.
- A request to the upload API without an administrator session must fail. Normal product-image GET requests are public.

## Implementation and validation

Uploads require the existing Administrator role, session cookie and ASP.NET Core antiforgery token. The frontend checks Origin and forwards multipart bytes only for `POST /api/admin/images`. The API caps upload size, limits uploads to 20 per administrator per minute, checks extensions against file signatures/container markers, and stores files outside `wwwroot` under generated names. Public image routes accept only those generated names and return image Content-Type with `nosniff`.

The browser checks that it can decode the chosen file before uploading. The server's signature checks are not a full image decoder or malware scanner. Original image bytes and metadata are retained. Replacements receive a different URL, so previous browser caching cannot replace the newly saved photo.

Source files:

| Responsibility | File |
| --- | --- |
| Photo selection, preview and saving the draft | `components/zenvya/admin-catalog.tsx` |
| Photo controls styling | `app/admin/admin.css` |
| Upload size checks and bounded binary reads | `lib/zenvya/image-upload.ts` |
| Protected multipart request forwarding | `lib/zenvya/admin-proxy.ts` |
| Public image forwarding | `lib/zenvya/image-proxy.ts` |
| Website image URL route | `app/images/uploads/[fileName]/route.ts` |
| Protected .NET upload endpoint | `backend/src/Zenvya.Api/Controllers/AdminImagesController.cs` |
| Public .NET image endpoint | `backend/src/Zenvya.Api/Controllers/ProductImagesController.cs` |
| File validation and persistent file storage | `backend/src/Zenvya.Api/Media/ProductImageStore.cs` |

Frontend checks can be run from the project root:

```powershell
node --experimental-strip-types --test tests/catalog.test.ts tests/admin.test.ts tests/image-upload.test.ts
npm run typecheck
npm run build:next
```

The 37 frontend tests, TypeScript check and standard Next.js production build passed during preparation. Backend compilation, real authenticated file uploads, disk persistence and browser interaction must be verified on your Windows laptop; the authoring environment has no .NET SDK or SQL Server and no available browser QA integration. Your previous confirmation covered product saving and archiving; it does not substitute for testing this new upload path.

The implementation follows the filename, size and content-validation guidance in [Microsoft's ASP.NET Core file upload documentation](https://learn.microsoft.com/en-us/aspnet/core/mvc/models/file-uploads?view=aspnetcore-10.0).
