# Storage Forensics

**Storage Forensics** is a portable, read-only local storage-analysis tool. It inventories a specific folder and produces a local HTML/JSON report covering metadata totals, filesystem capacity when available, first-level folder sizes, largest files, extension distribution, same-content duplicates, old files, exclusions, and snapshot growth comparisons.

> **Safety and privacy boundary:** Storage Forensics never deletes, moves, renames, uploads, or modifies scanned source files. File names, paths, timestamps, sizes, and report content can be sensitive; treat generated reports as private unless reviewed for sharing.

## What a scan does

The tool performs incremental directory traversal and skips symbolic links. It reads file metadata for the inventory. Duplicate detection first groups equal-size files and then streams only those candidate files through SHA-256 in 1 MiB chunks; it does not load candidate files entirely into memory. The report labels duplicate bytes as *potentially reclaimable after review*—it makes no deletion recommendation or automatic removal.

| Analysis | Behavior |
|---|---|
| Capacity | Reports total, free, and used filesystem capacity when the platform supplies it. |
| Folder map | Uses first-level relative folders as an equivalent visual distribution. |
| File types and largest files | Aggregates extensions and lists the 30 largest collected files. |
| Duplicates | Confirms same-content files using streaming SHA-256 for equal-size candidates. |
| Old files | Lists files older than the explicit `--old-days` threshold; age is an observation only. |
| Snapshots | Saves a versioned metadata index and compares added, removed, changed, file-count, and byte deltas. |

## Scope protection and exclusions

You must provide an explicit folder path. The CLI refuses the filesystem root and common protected system locations such as `/proc`, `/sys`, `/dev`, `/etc`, `/boot`, `/usr`, `/bin`, `/sbin`, and `/var/lib`. It excludes `.git`, `node_modules`, `.cache`, `System Volume Information`, and `$RECYCLE.BIN` by default. Add a basename exclusion with `--exclude`; use a specific data folder rather than a broad system location.

## Local Linux and Windows use

Install **Node.js 22+** and pnpm. The browser report is served only over `127.0.0.1` and the default port is configurable.

| Task | Linux / macOS shell | Windows PowerShell or Command Prompt |
|---|---|---|
| Run a read-only scan | `./run-local.sh scan /path/to/folder --out reports/scan` | `run-local.cmd scan C:\path\to\folder --out reports\scan` |
| Exclude a directory name | `./run-local.sh scan /path/to/folder --exclude node_modules --out reports/scan` | `run-local.cmd scan C:\path\to\folder --exclude node_modules --out reports\scan` |
| Save a snapshot | `./run-local.sh scan /path/to/folder --snapshot snapshots/current.json --out reports/current` | `run-local.cmd scan C:\path\to\folder --snapshot snapshots\current.json --out reports\current` |
| Compare a prior snapshot | `./run-local.sh scan /path/to/folder --compare snapshots/previous.json --out reports/compare` | `run-local.cmd scan C:\path\to\folder --compare snapshots\previous.json --out reports\compare` |
| Generate synthetic demo only | `./run-local.sh demo --out reports/demo` | `run-local.cmd demo --out reports\demo` |
| Serve a local report | `./run-local.sh serve reports/scan --port=4082` | `run-local.cmd serve reports\scan --port=4082` |

The demo uses clearly labeled, static **synthetic metadata**; it does not scan any folder or query filesystem capacity. The separate test fixture generator requires an empty directory. Generated reports live in the selected output directory as `storage-forensics.html` and `storage-forensics.json`. The hosted demo is separate from locally generated private reports.

## Snapshot interpretation

Snapshots contain relative path, size, and modification timestamp metadata; they do not include file contents. A comparison is meaningful only when scans use a comparable scope and exclusion set. The tool does not infer causation, ownership, retention policy, or whether a changed or duplicate file is safe to remove.

## Validation

```bash
pnpm install
pnpm test
pnpm check
pnpm demo
```

The test suite covers aggregation, duplicate grouping, exclusions, protected scopes, snapshots/growth comparisons, and report generation.

## License

MIT.

## Live Render Demo

A responsive, synthetic/demo report is available at [https://storage-forensics.onrender.com](https://storage-forensics.onrender.com). The hosted view uses only static synthetic metadata in memory, with no filesystem capacity query or report-directory discovery. It preserves the repository's documented local-first boundaries.

<!-- render-live-url:https://storage-forensics.onrender.com -->

<!-- clear-use-guide -->
## Clear use guide

### Install

Use Node.js 22 or newer, clone this repository, and install its dependencies:

```bash
git clone https://github.com/nandurpm/storage-forensics.git
cd storage-forensics
pnpm install
```

### Open it locally

Start the local web/report server:

```bash
pnpm start
```

Then open the URL printed by the terminal. The production report hosts use http://localhost:4080 unless a different PORT value is set. To choose another port, use PORT=5050 pnpm start on Linux/macOS or set PORT=5050 && pnpm start in Windows Command Prompt.


### Use the hosted version

**Live URL:** [https://storage-forensics.onrender.com](https://storage-forensics.onrender.com)

The hosted version is a browser-friendly report or application view. It runs on Render’s free tier, so the first request after inactivity can take longer while the instance starts.

### Windows and Linux

The same Node.js commands work in Windows PowerShell, Windows Command Prompt, and a Linux terminal. Use the platform-specific port command above only when you need a non-default local port.

### Important scope

This project follows its existing local-first and read-only boundaries. Demo/report content is generated or supplied through the documented local workflow; a hosted page does not provide hidden access to your device, private files, hardware, accounts, or network.

