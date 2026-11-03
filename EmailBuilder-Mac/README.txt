Email Builder — Mac
===================

WHAT THIS IS
  A self-contained copy of the Email Builder app plus a Mac launcher.
  The app is index.html plus the css/ and js/ folders (and the three
  favicon files) in this folder. Keep them together, next to the
  launcher. Zip this whole folder, move it to the Mac, and unzip it there.

FIRST RUN (one time only, after unzipping on the Mac)
  Zip files made on Windows don't carry the "executable" permission,
  so the launcher needs it granted once:

  1. Open Terminal (Cmd+Space, type "Terminal", Enter).
  2. Type:  chmod +x
     ...then a space, then drag "Email Builder.command" from Finder
     into the Terminal window (this fills in the path), and press Enter.
  3. Double-click "Email Builder.command" in Finder.

  If macOS says it "cannot be opened because it is from an
  unidentified developer": right-click the file, choose Open,
  then click Open in the dialog. Only needed the first time.

EVERY RUN AFTER THAT
  Double-click "Email Builder.command". A Terminal window opens,
  the server starts, and the app opens in your browser.
  Leave the Terminal window open while using the tool.
  Close the window to stop the server.

KEEPING IT CURRENT
  This folder is a COPY of the app. If the app has been updated since
  this folder was made, copy index.html, the css/ folder, the js/ folder
  and the favicon files (favicon.svg, favicon-32.png, favicon-180.png)
  from the main project folder over the ones in here before zipping.
