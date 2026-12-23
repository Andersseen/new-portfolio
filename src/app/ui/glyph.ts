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
import { LmnPaintBrushIcon } from 'lumen-icons/paint-brush';
import { LmnCpuChipIcon } from 'lumen-icons/cpu-chip';
import { LmnCircleStackIcon } from 'lumen-icons/circle-stack';
import { LmnGithubIcon } from 'lumen-icons/github';
import { LmnCog6ToothIcon } from 'lumen-icons/cog-6-tooth';
import { LmnPackageIcon } from 'lumen-icons/package';
import { LmnPencilSquareIcon } from 'lumen-icons/pencil-square';
import { LmnArrowPathIcon } from 'lumen-icons/arrow-path';
import { LmnArrowsRightLeftIcon } from 'lumen-icons/arrows-right-left';
import { LmnCodeBracketSquareIcon } from 'lumen-icons/code-bracket-square';
import { LmnRssIcon } from 'lumen-icons/rss';
import { LmnServerIcon } from 'lumen-icons/server';
import { LmnServerStackIcon } from 'lumen-icons/server-stack';
import { LmnShieldIcon } from 'lumen-icons/shield';
import { LmnCommandLineIcon } from 'lumen-icons/command-line';
import { LmnSquare2StackIcon } from 'lumen-icons/square-2-stack';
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
  | 'brush'
  | 'cards'
  | 'chip'
  | 'database'
  | 'github'
  | 'helm'
  | 'package'
  | 'pencil'
  | 'pipeline'
  | 'proxy'
  | 'repo'
  | 'rss'
  | 'server'
  | 'servers'
  | 'shield'
  | 'terminal'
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
    LmnPaintBrushIcon,
    LmnCpuChipIcon,
    LmnCircleStackIcon,
    LmnGithubIcon,
    LmnCog6ToothIcon,
    LmnPackageIcon,
    LmnPencilSquareIcon,
    LmnArrowPathIcon,
    LmnArrowsRightLeftIcon,
    LmnCodeBracketSquareIcon,
    LmnRssIcon,
    LmnServerIcon,
    LmnServerStackIcon,
    LmnShieldIcon,
    LmnCommandLineIcon,
    LmnSquare2StackIcon,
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
      @case ('brush') { <lmn-paint-brush [size]="size()" /> }
      @case ('chip') { <lmn-cpu-chip [size]="size()" /> }
      @case ('database') { <lmn-circle-stack [size]="size()" /> }
      @case ('github') { <lmn-github [size]="size()" /> }
      @case ('helm') { <lmn-cog-6-tooth [size]="size()" /> }
      @case ('package') { <lmn-package [size]="size()" /> }
      @case ('pencil') { <lmn-pencil-square [size]="size()" /> }
      @case ('pipeline') { <lmn-arrow-path [size]="size()" /> }
      @case ('proxy') { <lmn-arrows-right-left [size]="size()" /> }
      @case ('repo') { <lmn-code-bracket-square [size]="size()" /> }
      @case ('rss') { <lmn-rss [size]="size()" /> }
      @case ('server') { <lmn-server [size]="size()" /> }
      @case ('servers') { <lmn-server-stack [size]="size()" /> }
      @case ('shield') { <lmn-shield [size]="size()" /> }
      @case ('terminal') { <lmn-command-line [size]="size()" /> }
      @case ('cards') { <lmn-square-2-stack [size]="size()" /> }
      @case ('window') { <lmn-window [size]="size()" /> }
    }
  `,
})
export class Glyph {
  readonly name = input.required<GlyphName>();
  readonly size = input<12 | 14 | 16 | 20 | 24 | 32>(20);
}
