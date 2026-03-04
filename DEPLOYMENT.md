# Deployment Guide: SHOBHA FASHION MALL

Because this system is split into three parts (Backend API, Admin Panel, and the Storefront), they need to be deployed separately for the best performance and security.

We will use **Render.com** (best for Node.js backends) and **Vercel.com** (best for Next.js frontends).

## Part 1: Deploying the Backend to Render

Your Node.js backend handles the database connection and the image uploads. 

> [!WARNING]
> You **cannot** use local file storage (the `uploads/` folder we just created) when deployed to Render, because Render's free tier regularly wipes local files. You **MUST** switch back to Cloudinary.

1. **Upload your code to a new GitHub repository**
   - Push the `admin-system/backend` folder to GitHub.
   
2. **Revert Cloudinary Code (Crucial Step)**
   - Open `backend/config/cloudinary.js` and restore the original Cloudinary configuration that uses `multer-storage-cloudinary`.
   - Open `backend/routes/products.js` and revert the `image_url` logic back to `req.file.path`.

3. **Deploy on Render**
   - Go to [Render.com](https://render.com) and create a New **Web Service**.
   - Connect your GitHub repository.
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Environment Variables**: You must add all of your variables here!
     - `PORT` = `5000`
     - `MONGODB_URI` = `mongodb+srv://<your-username>:<your-password>@cluster.mongodb.net/clothing-store` *(You need a live MongoDB Atlas URL, not localhost)*
     - `JWT_SECRET` = `super_secret_jwt_key_12345`
     - `CLOUDINARY_CLOUD_NAME` = `your_cloud_name`
     - `CLOUDINARY_API_KEY` = `your_key`
     - `CLOUDINARY_API_SECRET` = `your_secret`
   - Click **Deploy**. Render will give you a live URL (e.g., `https://shobha-backend.onrender.com`).

---

## Part 2: Deploying the Storefront to Vercel

1. **Upload Code to GitHub**
   - Push your `admin-system/shobha-store` folder to GitHub.

2. **Deploy on Vercel**
   - Go to [Vercel.com](https://vercel.com) and click **Add New -> Project**.
   - Import your `shobha-store` repository.
   - Vercel will automatically detect that it is a Next.js project.

3. **Update Environment Variables**
   - In the Vercel deployment settings, add an Environment Variable:
   - `NEXT_PUBLIC_API_URL` = `https://shobha-backend.onrender.com/api` *(Use the live URL you got from Render in Step 1)*
   - Click **Deploy**.

---

## Part 3: Deploying the Admin Panel to Vercel

1. **Upload Code to GitHub**
   - Push your `admin-system/admin-panel` folder to GitHub.

2. **Deploy on Vercel**
   - Go to Vercel and import the `admin-panel` repository.

3. **Update Environment Variables**
   - Add the Environment Variable:
   - `NEXT_PUBLIC_API_URL` = `https://shobha-backend.onrender.com/api` *(Use the live Render URL)*
   - Click **Deploy**.

## Final Verification
Once all three are deployed, go to your new Admin Panel Vercel URL, log in (`admin@example.com` / `password123`), add a product with a Cloudinary image, and verify that it shows up on your live Storefront Vercel URL!
