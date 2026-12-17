import * as React from "react"

export function useOverlayOpen() {
  return React.useCallback(
    () =>
      Boolean(
        document.querySelector(
          'button[aria-expanded="true"], [data-slot="drawer-popup"][data-state="open"], [data-slot="dialog-popup"][data-state="open"], [role="dialog"][data-state="open"], [role="menu"][data-state="open"]'
        )
      ),
    []
  )
}
