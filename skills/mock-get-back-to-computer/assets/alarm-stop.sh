#!/bin/bash
# alarm-stop.sh — silence every running alarm started by alarm-start.sh.
#
# Registered as a UserPromptSubmit hook, so it runs on EVERY prompt the user
# submits, in every session. Two consequences, both deliberate:
#   * it prints only when the stop word blocks a prompt (hook stdout is
#     injected into Claude's context, and chatter here would pollute every
#     single prompt)
#   * it always exits 0, and finishes in milliseconds unless it really
#     stopped an alarm, when it waits about a second for the chime
#
# It also restores the system output volume that alarm-start.sh raised. The
# alarm restores that itself on the normal path; this is the backstop for a
# kill -9, a crash, or a reboot that left the Mac loud.
#
# Takes no arguments. Safe to run when no alarm exists.

STATE="$HOME/.claude/.get-back-alarm"
STOP_WORD="."
stopped=0
signalled=""
[ -d "$STATE" ] || exit 0

for f in "$STATE"/*.pgid; do
    [ -e "$f" ] || continue                      # no matches: the glob is literal
    pgid=$(basename "$f" .pgid)

    case "$pgid" in
        ''|*[!0-9]*) rm -f "$f"; continue ;;     # junk filename
    esac
    # Guard hard: `kill -TERM -1` would signal every process the user owns.
    [ "$pgid" -gt 1 ] 2>/dev/null || { rm -f "$f"; continue; }

    # Negative pgid signals the whole group, which is what takes afplay and
    # say down with the loop. Failure is normal here — a stale file just means
    # the alarm already ended.
    kill -TERM -"$pgid" 2>/dev/null && { stopped=1; signalled="$signalled $pgid"; }
    rm -f "$f"
done

# A stopped alarm plays a short chime at the alarm's volume and then restores
# the volume itself. Give it up to 3 seconds to finish, so the restore below
# does not turn the volume down before the chime has played.
for pgid in $signalled; do
    n=0
    while kill -0 "$pgid" 2>/dev/null && [ "$n" -lt 30 ]; do
        sleep 0.1
        n=$((n + 1))
    done
done

# Volume last, so a still-dying alarm cannot raise it again after we put it
# back. An alarm that ended normally has already removed its file, so this loop
# acts only on what a crash or kill -9 left behind. The file holds "<level> <muted>" as they were before the alarm began.
for f in "$STATE"/*.vol; do
    [ -e "$f" ] || continue
    read -r vol muted < "$f"
    case "$vol" in
        ''|*[!0-9]*) rm -f "$f"; continue ;;
    esac
    osascript -e "set volume output volume $vol" 2>/dev/null
    [ "$muted" = true ] && osascript -e 'set volume with output muted' 2>/dev/null
    rm -f "$f"
done

# Stop word. When this run really stopped an alarm and the submitted prompt is
# exactly the stop word, block the prompt: Claude Code then discards it without
# a model turn, so stopping the alarm costs no tokens. Any other prompt stops
# the alarm and goes to Claude as usual. stdin is read only on this path, so
# the every-prompt cost stays at milliseconds.
if [ "$stopped" -eq 1 ] && [ ! -t 0 ]; then
    prompt=$(plutil -extract prompt raw -o - - 2>/dev/null)
    prompt=$(printf '%s' "$prompt" | tr -d '[:space:]')
    if [ "$prompt" = "$STOP_WORD" ]; then
        printf '%s\n' '{"decision":"block","suppressOriginalPrompt":true,"reason":"The alarm is stopped. Claude did not receive this message."}'
    fi
fi

exit 0
