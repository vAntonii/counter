import { Clipboard, LaunchProps, LocalStorage, showHUD } from "@raycast/api";

const COUNTER_KEY = "counter-value";

type CounterCommandArguments = {
  action?: string;
};

type CounterAction =
  | { type: "increment" }
  | { type: "decrement" }
  | { type: "reset" }
  | { type: "set"; value: number }
  | { type: "invalid"; reason: string };

async function getCounterValue(): Promise<number> {
  const stored = await LocalStorage.getItem<string>(COUNTER_KEY);

  if (stored === undefined || stored === null) {
    return 0;
  }

  const parsed = Number(stored);

  if (Number.isNaN(parsed)) {
    return 0;
  }

  return parsed;
}

async function setCounterValue(value: number) {
  await LocalStorage.setItem(COUNTER_KEY, value.toString());
}

function parseAction(input?: string): CounterAction {
  if (!input) {
    return { type: "increment" };
  }

  const normalized = input.trim().toLowerCase();

  if (!normalized) {
    return { type: "increment" };
  }

  if (normalized === "increment") {
    return { type: "increment" };
  }

  if (normalized === "decrement") {
    return { type: "decrement" };
  }

  if (normalized === "reset") {
    return { type: "reset" };
  }

  const setMatch = normalized.match(/^set\s+(-?\d+(?:\.\d+)?)$/);
  if (setMatch) {
    return { type: "set", value: Number(setMatch[1]) };
  }

  const numericValue = Number(normalized);
  if (!Number.isNaN(numericValue)) {
    return { type: "set", value: numericValue };
  }

  return { type: "invalid", reason: `Unknown action: ${input}` };
}

async function persistAndAnnounce(value: number, hudMessage: string) {
  await setCounterValue(value);
  await Clipboard.copy(String(value));
  await showHUD(hudMessage);
}

export default async function main({
  arguments: launchArguments,
}: LaunchProps<{ arguments?: CounterCommandArguments }>) {
  try {
    const action = parseAction(launchArguments?.action);

    if (action.type === "invalid") {
      await showHUD(action.reason);
      return;
    }

    const currentValue = await getCounterValue();
    let nextValue = currentValue;
    let hudMessage = "";

    switch (action.type) {
      case "increment": {
        nextValue = currentValue + 1;
        hudMessage = `Counter: ${nextValue}`;
        break;
      }
      case "decrement": {
        nextValue = currentValue - 1;
        hudMessage = `Counter: ${nextValue}`;
        break;
      }
      case "reset": {
        nextValue = 0;
        hudMessage = "Counter reset to 0";
        break;
      }
      case "set": {
        nextValue = action.value;
        hudMessage = `Counter set to ${nextValue}`;
        break;
      }
      default: {
        hudMessage = `Counter: ${nextValue}`;
      }
    }

    await persistAndAnnounce(nextValue, hudMessage);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await showHUD(`Counter failed: ${message}`);
    throw error;
  }
}
