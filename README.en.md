# dsh-workspace-sort-options

English | [中文](./README.md)

A DeepSeek Harness (DSH) plugin that adds two workspace sort options to the Web sidebar.

- **Last prompt**: sort workspaces by the time of their last user prompt
- **Last response**: sort workspaces by the time of their last assistant response

A workspace's priority is the latest such time among its sessions **visible under the current filters**, newest first. Workspaces without a matching time go last, "Ungrouped" is pinned to the bottom, and ties keep the original order.

## Usage

Open the sidebar "View options" menu and pick "Last prompt" or "Last response" after "Last updated". The choice is stored in the browser's `localStorage`; click the built-in "Manual" / "Last updated" to switch back.

## Installation

Requires DSH `^0.3.0-rc.4 || ^0.4.0-rc.1`. Install this directory via `plugin_manager` (`link:` style), or clone the repo and install and enable `@local/dsh-workspace-sort-options`.

## How it works

The built-in workspace list can't be replaced wholesale, so the plugin enhances it non-invasively:

- **Host (`index.js`)**: serves an authenticated `GET /api/plugins/workspace-sort/timestamps` aggregating each session's `lastPromptAt` / `lastResponseAt` (live sessions updated incrementally; cold sessions read incrementally and cached).
- **Client (`client.js`)**: inserts the two menu items, computes workspace order with the same filtering rules as the built-in tree, and reorders via CSS `order`.

## Known limitations

- Drag-to-reorder only changes the underlying order; switch back to a built-in sort to see it.
- In the workspace tree, only siblings are compared using their own directly visible sessions; child times are not rolled up to parents.
- With `dsh-hide-empty-workspaces`, its "keep first N" uses the original order.
- Has no effect in the flat view.

## License

Unspecified.
