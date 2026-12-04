# ScrollTest — Instagram Pre-Flight & 3s Audition Studio

**ScrollTest** is a mobile-first, 100% client-side pre-flight studio for social media managers, video editors, and creators. Stress-test how Reels, Carousels, and Feed posts hold up during a fast, muted mobile scroll—and catch preventable UI collisions, aspect-ratio crops, and caption SEO friction before hitting Publish.

> **Reality Check:** Instagram's ranking systems evaluate real-time viewer behavior, timing, and cultural context that no external tool can predict. A post with a lower score here can still take off if the humor or timing hits a nerve, and a 95/100 post can still miss. ScrollTest flags **preventable technical & structural friction**, never creative taste.

---

### Core Features

* **3.0-Second Muted Audition Simulator:** Loops `0:00–0:03` on mute inside a realistic mobile viewport with a press-and-hold scroll test and an `End → Start` seamless loop checker.
* **UI Safe-Zone & 3:4 Profile Grid Masks:** Visualizes Instagram's top header, right-side action buttons, and bottom caption bar collisions—plus the `3:4` profile grid crop on `4:5` and `1:1` feed/carousel covers.
* **All Allowed Instagram Aspect Ratios:** Supports `9:16`, `4:5`, `3:4`, `1:1`, `16:9`, and `1.91:1` with automatic dimension detection and multi-slide carousel swipe testing (up to 20 slides).
* **7 Content Format Presets:** Reweights diagnostic rules across *Talking Head / Educational*, *Cinematic / Textless*, *Comedy / POV Skit*, *Before & After*, *Product / Local Spot*, *Audio Sync / Trend*, and *Carousel* so textless or slow-burn edits aren't unfairly penalized.
* **Caption & Social SEO Checker:** Verifies target search keyword placement inside the first 125 characters, enforces the 5-hashtag cap, and provides one-click formatted caption copy.
* **Direct `.PDF` Audit Export:** Generates a ready-to-share `.pdf` report (with captured frame snapshot, safe-zone notes, and editor checklist) directly on mobile or desktop via `jsPDF`.
* **Zero-Login Local Workspaces & Trial Reel Log:** Saves multiple client/brand profiles and post-trial metrics (`3s Skip %`, `Reach`, `DM Shares / Sends per Reach`) privately in browser `localStorage` with `.json` backup/restore.

---

### Tech Stack & Privacy

* **100% Client-Side:** Built with semantic HTML5, modern CSS, vanilla JavaScript, HTML5 `<canvas>` frame analysis, and `jsPDF`.
* **Zero Server Uploads:** Videos and images are processed locally in your browser via `URL.createObjectURL()`—nothing is uploaded or stored on external servers.
