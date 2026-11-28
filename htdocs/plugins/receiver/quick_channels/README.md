# quick_channels

Big buttons, one per SDR profile. Press a button to switch to that profile.
Meant for a single listener, so the short interruption while the SDR retunes is fine.

## Setup

1. In Settings > SDR devices, add one profile per frequency (or per group of
   frequencies). Give it a clear name, because the name is the button label.
   Set `start_freq` and `start_mod` so the receiver tunes to the channel when
   the profile is selected. Example for an airband channel (AM, 118-137 MHz range):

   - Name: `Tower 118.100`
   - Center frequency: `118500000`, sample rate: `2400000` (covers 117.3 to 119.7 MHz)
   - `start_freq`: `118100000` (must be inside the sampled band)
   - `start_mod`: `am`

2. Enable the plugin in `init.js` (see `init.js.sample`):

   ```js
   Plugins.quick_channels_config = { profiles: ['Tower', 'Ground'], simple_default: true };
   Plugins.load('quick_channels');
   ```

   `profiles` is optional. It limits and orders the buttons by name substring.
   `simple_default` sets whether the simple UI (keeps only the mute button,
   volume slider, squelch button and squelch slider of the receiver panel, and
   hides the rest of the panel, the bookmarks and the profile list) is on until the user toggles it with the
   `Full UI` / `Simple UI` button.
