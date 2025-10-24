# Cloudinary Configuration Instructions

To use Cloudinary for image storage instead of Firebase Storage, you need to:

1. Create a Cloudinary account at https://cloudinary.com
2. Get your Cloudinary credentials from the dashboard:
   - Cloud Name
   - API Key
   - API Secret
   - Upload Preset (create an unsigned preset for uploads)

3. Create a .env.local file in the project root with the following variables:

```
# Cloudinary Configuration
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset_here
```

4. The application is now configured to use Cloudinary for image uploads instead of Firebase Storage.

Note: Keep your .env.local file secure and never commit it to version control.
