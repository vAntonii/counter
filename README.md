# Counter

A simple counter for Raycast. Each time you run the command, the counter is incremented, stored locally, and copied to your clipboard. The current count is also shown in a HUD.

## Usage

- Launch the `Counter` command from the Raycast command palette.
- By default, the counter increases by one and is saved locally for the next invocation.
- The updated value is copied to your clipboard and displayed as a HUD notification.
- Provide the optional `action` argument to change the behavior: `increment`, `decrement`, `reset`, or `set <number>`.

## Resetting the counter

If you want to reset the counter, clear the stored value using Raycast preferences or run this helper command from the terminal:

```
raycast api extension run counter.counter --arguments action=reset
```

You can also manually remove the key `counter-value` from Raycast's Local Storage via the Raycast Debug console.
