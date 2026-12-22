import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LmnAtSymbolIcon } from 'lumen-icons/at-symbol';
import { LmnBoltIcon } from 'lumen-icons/bolt';
import { LmnBookOpenIcon } from 'lumen-icons/book-open';
import { LmnCloudIcon } from 'lumen-icons/cloud';
import { LmnCodeBracketIcon } from 'lumen-icons/code-bracket';
import { LmnComputerDesktopIcon } from 'lumen-icons/computer-desktop';
import { LmnCubeIcon } from 'lumen-icons/cube';
import { LmnCubeTransparentIcon } from 'lumen-icons/cube-transparent';
import { LmnCursorArrowRaysIcon } from 'lumen-icons/cursor-arrow-rays';
import { LmnDocumentTextIcon } from 'lumen-icons/document-text';
import { LmnFolderOpenIcon } from 'lumen-icons/folder-open';
import { LmnLanguageIcon } from 'lumen-icons/language';
import { LmnNewspaperIcon } from 'lumen-icons/newspaper';
import { LmnPhotoIcon } from 'lumen-icons/photo';
import { LmnPuzzlePieceIcon } from 'lumen-icons/puzzle-piece';
import { LmnSparklesIcon } from 'lumen-icons/sparkles';
import { LmnSquare3Stack3dIcon } from 'lumen-icons/square-3-stack-3d';
import { LmnSwatchIcon } from 'lumen-icons/swatch';
import { LmnUsersIcon } from 'lumen-icons/users';
import { LmnWindowIcon } from 'lumen-icons/window';

export type GlyphName =
  | 'at'
  | 'bolt'
  | 'book'
  | 'cloud'
  | 'code'
  | 'cube'
  | 'cursor'
  | 'document'
  | 'folder'
  | 'gem'
  | 'language'
  | 'monitor'
  | 'news'
  | 'photo'
  | 'puzzle'
  | 'sparkles'
  | 'stack'
  | 'swatch'
  | 'users'
  | 'window';

/**
 * A Lumen icon chosen by name, for content that carries its icon as data. Where the icon is known
 * in the template, import it from `lumen-icons/<name>` instead.
 */
@Component({
  selector: 'app-glyph',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    LmnAtSymbolIcon,
    LmnBoltIcon,
    LmnBookOpenIcon,
    LmnCloudIcon,
    LmnCodeBracketIcon,
    LmnComputerDesktopIcon,
    LmnCubeIcon,
    LmnCubeTransparentIcon,
    LmnCursorArrowRaysIcon,
    LmnDocumentTextIcon,
    LmnFolderOpenIcon,
    LmnLanguageIcon,
    LmnNewspaperIcon,
    LmnPhotoIcon,
    LmnPuzzlePieceIcon,
    LmnSparklesIcon,
    LmnSquare3Stack3dIcon,
    LmnSwatchIcon,
    LmnUsersIcon,
    LmnWindowIcon,
  ],
  host: { class: 'flex', 'aria-hidden': 'true' },
  template: `
    @switch (name()) {
      @case ('at') { <lmn-at-symbol [size]="size()" /> }
      @case ('bolt') { <lmn-bolt [size]="size()" /> }
      @case ('book') { <lmn-book-open [size]="size()" /> }
      @case ('cloud') { <lmn-cloud [size]="size()" /> }
      @case ('code') { <lmn-code-bracket [size]="size()" /> }
      @case ('cube') { <lmn-cube [size]="size()" /> }
      @case ('cursor') { <lmn-cursor-arrow-rays [size]="size()" /> }
      @case ('document') { <lmn-document-text [size]="size()" /> }
      @case ('folder') { <lmn-folder-open [size]="size()" /> }
      @case ('gem') { <lmn-cube-transparent [size]="size()" /> }
      @case ('language') { <lmn-language [size]="size()" /> }
      @case ('monitor') { <lmn-computer-desktop [size]="size()" /> }
      @case ('news') { <lmn-newspaper [size]="size()" /> }
      @case ('photo') { <lmn-photo [size]="size()" /> }
      @case ('puzzle') { <lmn-puzzle-piece [size]="size()" /> }
      @case ('sparkles') { <lmn-sparkles [size]="size()" /> }
      @case ('stack') { <lmn-square-3-stack-3d [size]="size()" /> }
      @case ('swatch') { <lmn-swatch [size]="size()" /> }
      @case ('users') { <lmn-users [size]="size()" /> }
      @case ('window') { <lmn-window [size]="size()" /> }
    }
  `,
})
export class Glyph {
  readonly name = input.required<GlyphName>();
  readonly size = input<12 | 14 | 16 | 20 | 24 | 32>(20);
}
