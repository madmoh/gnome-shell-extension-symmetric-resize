# Symmetric Resize

Resize a window from its center or keep its aspect ratio on GNOME Shell 49, 50, and 51.

![The Calculator window resizes around its center as the pointer drags a corner, the right edge, and the top edge.](demo.gif)

Hold a key and drag a window edge or corner.

| Key | Behavior |
| --- | --- |
| Ctrl | The window resizes around its center. Opposite edges move by the same amount. |
| Shift | The window keeps its aspect ratio. For a corner, the larger percentage change sets the size. For an edge, the other two sides move equally. |
| Ctrl+Shift | The window keeps its center and aspect ratio. |

You can press or release a key during a drag. In the extension preferences, select Shift, Ctrl, Alt, Super, or Disabled for each action. Select the same key for both actions to use them together.

GNOME Shell uses Shift to snap a window to nearby edges. To keep Shift for snapping, assign both actions to other keys.

## Install from packaged releases

Download `symmetric-resize@madmoh.github.io.shell-extension.zip` from the [releases page](https://github.com/madmoh/gnome-shell-extension-symmetric-resize/releases). Then install the package.

```sh
gnome-extensions install --force symmetric-resize@madmoh.github.io.shell-extension.zip
```

Sign out and sign in. Then enable the extension.

```sh
gnome-extensions enable symmetric-resize@madmoh.github.io
```

## Install from source

Install Git, Make, GLib tools, `bsdtar`, and the GNOME Extensions command-line tool.

```sh
git clone https://github.com/madmoh/gnome-shell-extension-symmetric-resize.git
cd gnome-shell-extension-symmetric-resize
make install
```

Sign out and sign in. Then enable the extension.

```sh
gnome-extensions enable symmetric-resize@madmoh.github.io
```

## Testing

Use Bun to check the JavaScript files. Then create the package.

```sh
make lint
make pack
```

Run the end-to-end test on a machine with GNOME Shell 49, 50, or 51. The test starts a separate headless GNOME Shell with temporary settings. Select the local machine or a remote host.

```sh
make e2e TARGET=local
make e2e TARGET=user@host
```
