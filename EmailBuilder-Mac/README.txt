Email Builder — Mac
===================

WHAT THIS IS
  A self-contained copy of the Email Builder app plus a Mac launcher.
  Zip this whole folder, move it to the Mac, and unzip it there.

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
  index.html in this folder is a SNAPSHOT of the app. If the app has
  been updated since this folder was made, copy the latest index.html
  from the main project folder over the one in here before zipping.
