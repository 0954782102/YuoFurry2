YouFurry — demo web app (HTML/CSS/JS)
Files:
- index.html
- style.css
- script.js

Notes:
- This is a client-side demo. DO NOT embed real YouTube API keys into client-side JS for production.
- To use YouTube Data API securely, create a server-side proxy (Node/Express) storing the key in environment variables.
- To build an APK, use Capacitor, Cordova, or Trusted Web Activity (TWA) with these files as the web asset root.

Example quick-start with Capacitor:
1. npm init -y
2. npm install @capacitor/core @capacitor/cli
3. Put these files into a folder (www/) and follow Capacitor docs to add Android platform.
