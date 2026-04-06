# GoDaddy cPanel Deployment Guide

This guide will help you deploy your React application to GoDaddy cPanel hosting.

## Step 1: Build Your Application

First, build your application for production:

```bash
npm run build:prod  # This will build the app and copy .htaccess to the dist folder
```

This will create a `dist` folder with all the optimized files for production.

## Step 2: Upload Files to cPanel

1. Log in to your GoDaddy cPanel account
2. Navigate to the File Manager
3. Go to the public_html directory (or the subdirectory where you want to deploy)
4. Upload all files from the `dist` folder to this directory

You can upload files in two ways:
- Use the cPanel File Manager's upload feature
- Use FTP with credentials provided by GoDaddy

## Step 3: Verify .htaccess File

The build process automatically copies the `.htaccess` file to the dist folder. This file is crucial for:
- URL rewriting for React Router
- Setting proper caching headers
- Enabling GZIP compression

If the `.htaccess` file is missing after upload, create it manually with the content from this project.

## Step 4: Set Permissions

Set the correct permissions for your files:
- Folders: 755 (drwxr-xr-x)
- Files: 644 (-rw-r--r--)

In cPanel File Manager:
1. Select all files and folders
2. Click "Permissions" (or right-click and select "Change Permissions")
3. Set the appropriate permissions

## Step 5: Test Your Deployment

Visit your website to ensure everything is working correctly:
- Check that the homepage loads
- Test navigation between pages
- Verify that images and assets load properly
- Test any API connections

## Troubleshooting

### 404 Errors on Page Refresh
If you get 404 errors when refreshing pages, check that:
- The `.htaccess` file is properly uploaded
- URL rewriting is enabled on your server

### API Connection Issues
If your app can't connect to Supabase:
- Verify that your production environment variables are correctly set
- Check that your Supabase project allows requests from your domain

### Missing Assets
If images or other assets don't load:
- Check file permissions
- Verify that paths are correct
- Ensure Content Security Policy headers aren't blocking resources

### Blank Page or JavaScript Errors
If you see a blank page or JavaScript errors:
- Check browser console for specific errors
- Verify that all JavaScript files were uploaded correctly
- Make sure the Content Security Policy in .htaccess isn't blocking scripts

## Additional Notes

### Environment Variables
This build uses the production environment variables from `.env.production`. Make sure they're correctly configured for your production environment.

### Subdirectory Deployment
If deploying to a subdirectory (e.g., `yourdomain.com/app/`), update the `base` path in `vite.config.ts` to match your subdirectory (e.g., `/app/`).

### SSL/HTTPS
For secure connections, ensure SSL is enabled for your domain through GoDaddy.

### Performance Optimization
The build is already optimized with:
- Code splitting
- Asset minification
- Proper caching headers
- GZIP compression
- Code splitting for better performance

### Troubleshooting 404 Errors
If you encounter 404 errors when navigating directly to routes:
1. Verify the .htaccess file is present and has the correct rewrite rules
2. Check if mod_rewrite is enabled on your hosting
3. Contact GoDaddy support if the issue persists

## Support

If you encounter issues with your GoDaddy cPanel deployment, consult:
- GoDaddy's support documentation
- React Router documentation for deployment considerations
- Vite deployment documentation at https://vitejs.dev/guide/static-deploy.html