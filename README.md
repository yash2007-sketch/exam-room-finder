# Exam Room Finder

A small website that lets students find their exam room by scanning the barcode on their college ID card (or typing their USN). The exam section uploads the seating plan once, and every phone or kiosk shows the same data.

## Features

**For students**
- Scan the ID card barcode with the phone camera, use a USB barcode scanner, or type the USN.
- Shows the room number in large text, with the exam, subject, date and time when available.
- The result clears after 10 seconds so the next student can use the kiosk.
- Shows only that student's own allotment, never a list of students.

**For the exam section (admin page)**
- Password-protected page at `/admin`.
- Upload the university notice as a **PDF** or **Excel** file (`.xlsx`, `.xls`, `.csv`), or paste its text. Rooms, subject, date and time are filled in for review.
- Or type rooms by hand, with USN ranges such as `1MV25EC096-126`.
- Warns when the same USN appears in more than one room.
- "Load current plan" brings back the saved rooms so a last-minute change is a quick edit.

## How it works

- `index.html` is the student page. It calls the server function to look up one USN at a time.
- `admin.html` is the staff page. After sign-in it reads the notice, fills the room form, and saves the plan.
- `netlify/functions/seating.mjs` is the server function. It stores the plan in Netlify Blobs and checks the admin password.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Student page (scan or type USN) |
| `admin.html` | Admin page (login, upload, edit rooms) |
| `netlify/functions/seating.mjs` | Server function and storage |
| `package.json` | Dependency: `@netlify/blobs` |
| `netlify.toml` | Makes `/admin` open `admin.html` |
| `sheet_T1_year25.txt` | Example room and USN-range text for testing |
| `sample_seating.csv` | Example CSV (not used by the current version) |

## Deploy (GitHub + Netlify)

1. Put these files in a GitHub repository, keeping the folder structure. The function must be at `netlify/functions/seating.mjs`.
2. In Netlify choose **Add new site → Import an existing project**, pick the repository, leave build settings blank, and deploy. Netlify installs `@netlify/blobs` from `package.json`.
3. Set the admin password: **Site configuration → Environment variables → Add a variable**.
   - Key: `ADMIN_PASSWORD`
   - Value: your password
   - Make sure the **Functions** scope is included.
4. Go to **Deploys → Trigger deploy → Deploy site**. The password only works after a new deploy.
5. Open `https://your-site.netlify.app/admin` and sign in.

To update later, replace the files in the repository. Netlify redeploys automatically.

## Using the admin page

1. Open `/admin` and sign in.
2. **Step 1:** choose the notice file (PDF or Excel) or paste its text, then press **Read notice**.
3. **Step 2:** add the exam name, check the date, time and rooms, and fix anything that looks wrong.
4. Press **Save and publish**. All devices see the new plan straight away.

### What the notice reader expects

- **PDF** with real text (exported from software, not a scan or photo).
- **Excel / CSV**, in either layout:
  - a header row with a `Room No` column next to each USN, or
  - room heading rows like `14.ROOM NO NB 319` followed by the USNs.
- USNs are read in the form `1MV25IC021`. Rows may also carry a subject code and subject name.
- **Manual entry** accepts ranges (`1MV25CS228-241`) and single USNs, one per line.

## API

| Request | Auth | Result |
| --- | --- | --- |
| `GET /api/seating?usn=1MV25IC021` | none | That student's room details, or 404 |
| `GET /api/seating` | none | `{ "count": N }` |
| `GET /api/seating?sheet=1` | admin password | The saved admin form data |
| `POST /api/seating` | admin password | Saves the plan (replaces the old one) |

The password is sent in the `x-admin-password` header.

## Scanning tips

- The camera scanner reads Code 128, Code 39, QR and EAN-13. It accepts only text shaped like a USN, and only after reading the same USN twice.
- If it reads something that is not a USN, the screen shows what it read and the barcode type. That tells you what the card really encodes.
- Hold the card flat and steady, 15 to 20 cm away, in good light, without glare from the lamination.
- Camera access needs HTTPS, which Netlify links provide.
- A USB barcode scanner is the most reliable at a kiosk. It types the code like a keyboard.
- `index.html` has a small script near the bottom that shows script errors as a red bar. You can remove it once everything works.

## Troubleshooting

| Problem | Likely cause and fix |
| --- | --- |
| "Wrong password" with the right password | `ADMIN_PASSWORD` not set, wrong key name, Functions scope missing, or no redeploy after adding it |
| "Save failed (500)" | Check **Logs → Functions** in Netlify. Usually the `netlify` folder structure or `@netlify/blobs` missing from `package.json` |
| Student page shows "No allotment found" | The USN is not in the saved plan. Open `/admin`, press **Load current plan**, and check |
| Student page shows nothing | Hard-refresh the page. Look for the red script-error bar. Check `/api/seating` returns a count |
| "No text found" when reading a file | The PDF is a scan or photo. Use the PDF or Excel the notice was made from |
| Phone cannot open a local Live Server address | College Wi-Fi often blocks device-to-device traffic. Use the Netlify link or a phone hotspot |

## Limitations

- Only one seating plan is stored. Saving a new one replaces the old plan.
- Scanned PDFs and photos of the notice cannot be read.
- The notice reader was tested on files made to match a sample notice, not on the university's real files. Always check the filled rooms before saving.
- Anyone who knows or guesses a USN can look up that student's room, the same as on a notice board.
- There is a single shared admin password.
