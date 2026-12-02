# get-back-to-computer

A skill for [Claude Code](https://claude.com/claude-code) that **shouts for you** when it gets stuck on something only you can do.

You set Claude working on something long, and you walk away — kitchen, garden, the next building. Ten seconds later it hits a login that wants a one-time code that expires in sixty seconds. It prints a polite line into the terminal and waits. You are not there to read it. The code expires, the session dies, and you come back forty minutes later to find nothing happened.

This skill makes noise instead. When Claude reaches the wall, it starts a siren — macOS system sounds, layered and repeating, plus a synthesised voice saying what it needs — and the siren **escalates** the longer you ignore it. It goes silent when you press two keys quickly, shake the mouse, or send any message, and a short two-note chime tells you the stop worked.

> **Claude Code** is Anthropic's coding assistant that runs in your terminal — the black window where you type commands. A **skill** is a set of instructions you can hand it on demand by typing a `/` command.

## The skill

| Command | What it does |
|---|---|
| `/mock-get-back-to-computer` | Sounds the alarm right now, or waits for a condition you describe in plain English and sounds it then. |

It is **manual only**, and that is the whole bargain. An alarm is rude, so Claude will never decide on its own to fill your house with a siren — it does it when you ask, and only for things you genuinely have to be present for.

## What you need

- **[Claude Code](https://claude.com/claude-code)** — Anthropic's assistant for your terminal. Install it first; nothing here works without it.
- **A Mac.** The alarm is built on three programs that come with macOS: `afplay` (plays a sound file), `say` (reads text aloud), and `osascript` (which is how it turns the volume up). There is nothing to install and nothing to buy.
- **Or Windows, at your own risk.** There is a Windows version, but it has never been tested. See [Windows](#windows). There is no Linux version.

You do **not** need to remember to turn the speakers up — the alarm does that itself, and puts your volume back afterwards. See [Your volume](#your-volume).

## Installing

The alarm needs Claude Code, so there is no option for other agents. It has two parts: the **skill** itself, and one small **hook**, a line of configuration that lets the alarm stop when you send a message. Option 1 sets up both. Pick one option.

### Option 1 — ask Claude Code to do it

This is the easiest way, and you do not need a terminal. Open Claude Code and paste this:

```
Please install the Claude Code skills from https://github.com/panuakdet-gmail/mock-get-back-to-computer.

1. Download the repository, with its full history, to a temporary folder.
2. For each folder inside its skills/ folder, look for a folder with the same name in ~/.claude/skills/.
   - If there is none, copy the folder there.
   - If there is one, and every file in it matches a version that was once published in this repository, replace it with the new version.
   - If there is one, and it matches no published version, I have edited it. First move my copy to ~/.claude/skill-backups/<folder name>-<today's date>/. Then install the new version, show me what I had changed, and offer to merge my changes into it.
3. Read the installed SKILL.md and register the UserPromptSubmit hook it describes, pointing at ~/.claude/skills/mock-get-back-to-computer/assets/alarm-stop.sh (on Windows, alarm-stop.ps1, run through powershell.exe as SKILL.md describes). If that hook is already registered, leave it alone.
4. Delete the temporary download and tell me what you installed or updated.
```

Claude Code asks your permission before it changes anything. When it has finished, restart Claude Code.

**To update later**, paste the same prompt again. If you changed the skill yourself, your version is saved first, and Claude Code offers to merge your changes into the new one.

### Option 2 — install as a plugin

Choose this if you want Claude Code to handle updates for you. Inside Claude Code, run:

```
/plugin marketplace add panuakdet-gmail/mock-get-back-to-computer
/plugin install get-back-to-computer@get-back-skills
```

To update later, run `/plugin marketplace update get-back-skills`. Do not also use Option 1, otherwise the skill is installed twice.

Then set up the hook, as described in **The hook** below.

### Option 3 — copy the folder yourself

On a Mac, in a terminal:

```bash
git clone https://github.com/panuakdet-gmail/mock-get-back-to-computer.git
mkdir -p ~/.claude/skills
cp -R mock-get-back-to-computer/skills/mock-get-back-to-computer ~/.claude/skills/
chmod +x ~/.claude/skills/mock-get-back-to-computer/assets/*.sh
```

Then restart Claude Code and set up the hook. To update, delete the downloaded `mock-get-back-to-computer` folder and run the same commands again. This replaces the installed folder, so any changes you made to it are lost.

### The hook

A **hook** is a command Claude Code runs automatically at a fixed moment. This one runs on `UserPromptSubmit` — every time you press Enter on a message — and all it does is kill any alarm that is sounding. That is why the siren stops when you send a message, even while Claude is still stuck mid-task and cannot act for itself.

Add it to `~/.claude/settings.json`:

```json
"hooks": {
  "UserPromptSubmit": [
    { "hooks": [ { "type": "command",
        "command": "/absolute/path/to/skills/mock-get-back-to-computer/assets/alarm-stop.sh",
        "timeout": 5 } ] }
  ]
}
```

Replace the path with wherever the file actually landed — `~/.claude/skills/…` if you installed by hand, or the plugin's own folder under `~/.claude/plugins/` if you installed as a plugin. It must be the full path, starting with `/`.

On Windows, the command is:

```
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "C:/Users/<you>/.claude/skills/mock-get-back-to-computer/assets/alarm-stop.ps1"
```

Easiest way to get this right, whichever option you used:

```
Register the alarm-stop.sh script from the mock-get-back-to-computer skill
as a UserPromptSubmit hook in my Claude Code settings.
```

Two things worth knowing. The scripts **run where they are installed** — do not copy them somewhere else, because the hook hard-codes one path and a second copy would drift out of step with it. And register **only** `UserPromptSubmit`: a `Stop` hook would kill the alarm a few seconds after it started, which defeats the point.

Without the hook, the alarm on a Mac still stops on the keyboard or mouse gesture described below, but not when you send a message. On Windows it runs until the time limit. Worth the two minutes.

### Stopping the alarm

There are three ways, and the first two do not use any of your Claude usage:

1. **Press two keys within a second, or shake the mouse.** Any two keys count, including Shift and Control. A shake means moving the mouse or a finger on the trackpad back and forth a few times. One key press or one bump of the desk does not stop the alarm, so the cat cannot silence it by accident.
2. **Send a message that is only a full stop (`.`).** The hook stops the alarm and discards the message, so Claude does not receive it and does not reply. You see "The alarm is stopped. Claude did not receive this message."
3. **Send any other message.** The alarm stops and Claude receives the message as usual.

Each of these ends with a short two-note chime, so you know the stop worked. When the alarm ends because its time limit ran out, it does not chime.

The gesture, the full-stop message and the chime exist on macOS only. On Windows, the alarm stops when you send any message.

## Using it

### Call me back when something happens

Describe the moment you want to be fetched, in your own words:

```
/mock-get-back-to-computer call me when the deploy finishes
/mock-get-back-to-computer shout when the test suite goes red
/mock-get-back-to-computer alarm when you need my password
```

There is no fixed vocabulary — Claude works out how to watch for whatever you described, including the failure case. A watcher that only listens for success stays quiet through a crash, and silence is indistinguishable from *still working*.

### Call me back right now

No argument means you are already away and want fetching immediately:

```
/mock-get-back-to-computer
```

### Put a time limit on it

Fold it into the same sentence:

```
/mock-get-back-to-computer wait for the upload, for up to 10 minutes
/mock-get-back-to-computer keep going until I come
```

Unstated, the alarm gives up after **60 minutes** — a safety net so a forgotten alarm cannot run all night, not a schedule. "Keep going until I come" removes the limit entirely.

## What it sounds like

Three sound files that ship with macOS — `Sosumi`, `Basso`, `Submarine`, `Glass` — layered into a siren, then a voice reading a short line drawn from whatever Claude actually needs. It gets more insistent as the rounds go by:

| Rounds | Siren | Voice | Silence between |
|---|---|---|---|
| 1–3 | 4 beats | one voice | 6 seconds |
| 4–8 | 6 beats | two voices | 3 seconds |
| 9+ | 8 beats | two voices | 1 second |

From the second minute onward the voice also tells you **how long it has been waiting** — "Approve the login on your phone. Waiting 7 minutes." So when you walk in you know straight away whether you missed it by seconds or by an hour.

The spoken line is written for someone who cannot see the screen, so it says what to *do* rather than what happened — "Approve the login on your phone", not "authentication pending". Short codes get spelled out in the NATO alphabet, because text-to-speech mangles `A7K` but sails through "Alpha Seven Kilo". Secrets are never spoken: passwords, tokens, and full account numbers stay on the screen where only you can see them. When there is genuinely nothing specific to say, the voice falls back to *get back to the computer*.

When you arrive, the screen carries the detail — the code to read back, the button to press — in one line, without a wall of text between you and the thing that is waiting.

## Your volume

An alarm playing into a muted Mac is the worst thing this skill could do: it looks like it worked, and nobody heard a sound. So the alarm takes charge of the system volume for as long as it is running.

- **It unmutes and turns you up** if you are below its floor, and **escalates** as the wait drags on: 55% for the first minute, 65% up to three minutes, 75% up to six, then 85% and no higher. The top of the scale is left alone on purpose — it distorts small speakers, which makes the speech *harder* to understand, not easier.
- **It never turns you down.** Already sitting at 90%? It stays at 90%.
- **It backs off the moment you react.** Reach over and turn the volume down and the alarm takes that as its new ceiling and stops climbing. Mute it and it stops touching your audio altogether and leaves the mute alone — you asked for quiet.
- **It puts everything back.** Your original level and mute state are restored when the alarm stops, both by the alarm itself and again by the stop script, so a crash cannot leave your Mac loud.

The one thing no volume setting can fix is **where the sound comes out**. If your Mac is playing to headphones on the desk or a speaker in another room, no level is loud enough in the right place. The alarm is sound and nothing else — there is no second channel to fall back on.

## The rules it follows while you are away

- **Nothing irreversible.** An alarm means Claude is at a step needing a human, so it does not spend the wait sending, publishing, purchasing, deleting, or accepting terms on your behalf.
- **One alarm per thing.** It will not re-fire because you did not answer — the alarm is already escalating on its own.
- **Expiring things get a warning.** If a code or a signing window is running out, that goes in the spoken line too, and Claude will not burn a fresh one until you say you are ready.
- **No apology when you arrive.** It opens with what it needs, not with a recap of the noise it just made.

## What it produces

Nothing on disk except two short-lived files per running alarm, under `~/.claude/.get-back-alarm/`: a marker naming the running alarm, and a note of the volume and mute state to restore. Both are deleted when the alarm stops. No network calls, no accounts, no telemetry.

```
skills/mock-get-back-to-computer/
├── SKILL.md              the instructions Claude follows
└── assets/
    ├── alarm-start.sh    starts the escalating alarm, manages the volume, returns instantly
    ├── alarm-stop.sh     silences every running alarm — this is what the hook runs
    ├── alarm-watch.js    watches for two key presses or a mouse shake, and stops the alarm
    ├── chime.wav         the two-note chime played when you stop the alarm
    ├── alarm-start.ps1   the same two jobs on Windows (untested)
    ├── alarm-stop.ps1
    └── win-audio.ps1     Windows volume control, used by both .ps1 scripts
```

## Windows

The Windows version is offered **as a courtesy, with no guarantee**. It was written without a Windows machine and has never been run. It tries to do what the Mac version does, except for the keyboard and mouse gesture, the full-stop message and the chime, using sounds, a voice, and a notification that come with Windows.

The skill tells Claude Code that it is responsible for making the alarm work on your machine. The first time you use it, Claude Code plays a short test alarm and asks what you heard. If a part does not work, it fixes it or drops it, so you end up with a simpler alarm rather than none, for example a siren and a notification without the voice.

## Credits

Written from scratch by its author. It calls two programs Apple ships with macOS — `afplay` and `say` — and plays sound files that come with the operating system; none of that is copied or redistributed here.

## Licence

MIT — see [LICENSE](LICENSE). It covers the text and code in this repository. It says nothing about the macOS sound files the alarm plays, which are Apple's and stay on your own machine.
