"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { addRoom, type AddRoomState } from "@/app/homes/[homeId]/rooms/actions";

const ring =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";

const suggestions = ["Kitchen", "Living room", "Bedroom", "Bathroom", "Hallway", "Balcony", "Closet", "Laundry"];

function AddButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`min-h-11 shrink-0 rounded-lg border-2 border-primary bg-surface px-4 font-semibold text-primary hover:bg-primary-tint disabled:opacity-60 ${ring}`}
    >
      {pending ? "Adding…" : "Add room"}
    </button>
  );
}

export function AddRoomForm({ homeId }: { homeId: string }) {
  const [state, formAction] = useActionState(addRoom.bind(null, homeId), {} as AddRoomState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.added) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="mt-4" noValidate>
      <label htmlFor="room-name" className="mb-1.5 block text-sm font-semibold text-ink">
        Add a room
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="room-name"
          name="name"
          type="text"
          list="room-suggestions"
          placeholder="Kitchen"
          autoComplete="off"
          maxLength={60}
          aria-describedby="room-name-status"
          className={`min-h-11 w-full rounded-lg border border-border-strong bg-surface px-3 text-base text-ink placeholder:text-ink-2 ${ring}`}
        />
        <datalist id="room-suggestions">
          {suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
        <AddButton />
      </div>
      <p id="room-name-status" role="status" className="mt-2 text-sm text-ink-2">
        {state.added ? `${state.added} added.` : ""}
      </p>
      {state.error && (
        <p role="alert" className="mt-1 text-sm font-semibold text-danger">
          {state.error}
        </p>
      )}
    </form>
  );
}
