Email Builder — Mac
===================

WHAT THIS IS
  A self-contained copy of the Email Builder app plus a Mac launcher.
  The app is index.html plus the css/ and js/ folders (and the three
  favicon files) in this folder. Keep them together, next to the
  launcher.

FIRST RUN (one time only, after unzipping on the Mac)
  1. Double-click EmailBuilder-Mac.zip to unzip it, then open the
     EmailBuilder-Mac folder.
  2. Double-click "Email Builder.command".
  3. macOS will probably block it because it isn't from the App Store
     or an identified developer ("Apple could not verify..." or
     "cannot be opened"). Click Done (or Cancel), then:
       - Open System Settings > Privacy & Security.
       - Scroll down to the message about "Email Builder.command"
         and click Open Anyway. Enter your password if asked.
       - Click Open Anyway again in the dialog that follows.
     (On macOS 14 and older you can instead right-click the file,
     choose Open, then click Open.)
  4. If macOS offers to install the "command line developer tools",
     click Install and wait for it to finish, then double-click
     "Email Builder.command" again. This provides Python, which runs
     the local server. It's a one-time install.

  If double-clicking says you don't have permission to run the file,
  open Terminal (Cmd+Space, type "Terminal", Enter), type
      chmod +x
  then a space, drag "Email Builder.command" from Finder into the
  Terminal window, and press Enter. Then double-click it again.

EVERY RUN AFTER THAT
  Double-click "Email Builder.command". A Terminal window opens,
  the server starts, and the app opens in your browser at
  http://127.0.0.1:8080/
  Leave the Terminal window open while using the tool.
  Close the window to stop the server.

KEEPING IT CURRENT
  This folder is a COPY of the app. When the app is updated, the
  maintainer rebuilds it on the main project with
      python scripts/package-mac.py
  which refreshes this folder and writes dist/EmailBuilder-Mac.zip.
  Replace your whole EmailBuilder-Mac folder with the new zip's copy.
