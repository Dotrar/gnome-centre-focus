/* extension.js
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 *
 * SPDX-License-Identifier: GPL-2.0-or-later
 */

import Clutter from 'gi://Clutter';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

export default class CentreFocusExtension extends Extension {
    enable() {
        // when a new window is focused, move the mouse
        // we want a reference to `this` so we will pass
        // a closure
        this._handler = global.display.connect(
            'notify::focus-window', 
            ()=>{this._moveMouse()}
        );
        
        this._seat = Clutter
            .get_default_backend()
            .get_default_seat();
    }

    disable() {
        if (this._handler) {
            global.display.disconnect(this._handler);
            this._handler = null;
        }
        this._seat = null;
    }
    
    _moveMouse(){
        // get currently focused window 
        const win = global.display.focus_window;
        if (this._seat == null || win == null){
            return;
        }
        const win_rect = win.get_frame_rect();
        const [x, y] = global.get_pointer();

        //check if the cursor is already in the window
        const in_window = x >= win_rect.x && x < win_rect.x + win_rect.width &&
            y >= win_rect.y && y < win_rect.y + win_rect.height;
        if (in_window){
            return;
        }
        
        //move to new position
        const nx = win_rect.x + win_rect.width / 2;
        const ny = win_rect.y + win_rect.height / 2;
        this._seat.warp_pointer(nx, ny);
    }

}
