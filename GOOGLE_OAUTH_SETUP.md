# 🔐 Google OAuth Setup Guide

To enable the "Continue with Google" feature, you **MUST** provide valid Google Cloud credentials. Without these, the backend cannot communicate with Google's servers, resulting in `Error 401: invalid_client`.

## 🚀 Step 1: Create Google Cloud Project

1.  Go to the [Google Cloud Console](https://console.cloud.google.com/).
2.  Click **Select a project** (top left) > **New Project**.
3.  Name it "QuickNews" and click **Create**.

## ⚙️ Step 2: Configure OAuth Consent Screen

1.  In the left sidebar, navigate to **APIs & Services** > **OAuth consent screen**.
2.  Select **External** (for testing) or **Internal** (if you have a Workspace). Click **Create**.
3.  **App Information**:
    - **App name**: QuickNews
    - **User support email**: Your email
    - **Developer contact information**: Your email
4.  Click **Save and Continue** until finished.

## 🔑 Step 3: Create Credentials

1.  Go to **APIs & Services** > **Credentials**.
2.  Click **+ CREATE CREDENTIALS** > **OAuth client ID**.
3.  **Application type**: Web application.
4.  **Name**: QuickNews Web Client.
5.  **Authorized redirect URIs** (CRITICAL):
    - Click **+ ADD URI**.
    - Enter: `http://localhost:3002/api/v1/auth/google/callback`
    - _Note: This must match exactly what is in your backend configuration._
6.  Click **Create**.

## 📝 Step 4: Update Environment Variables

1.  Copy the **Client ID** and **Client Secret**.
2.  Open `services/auth-service/.env`.
3.  Replace the placeholder values:

```env
GOOGLE_CLIENT_ID=your_pasted_client_id_here
GOOGLE_CLIENT_SECRET=your_pasted_client_secret_here
CALLBACK_URL=http://localhost:3002/api/v1/auth/google/callback
```

## ✅ Step 5: Restart Auth Service

After updating the `.env` file, the Auth Service usually restarts automatically. If not:

```bash
# In the terminal running auth-service
Ctrl+C
npm run dev
```

## 🧪 Testing

1.  Go to the Register or Login page.
2.  Click "Continue with Google".
3.  You should now see the official Google Account Chooser popup.
4.  Select an account.
5.  You will be redirected back to the app, logged in!

---

**Troubleshooting:**

- **invalid_client**: Credentials in `.env` are wrong or missing.
- **redirect_uri_mismatch**: The URL in Google Console does not match `http://localhost:3002/api/v1/auth/google/callback` exactly.
