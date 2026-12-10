export interface WalkerOptions {
  mapLegacyAlignment: boolean;
  buttonForHashToggles: boolean;
  supportSubmenus: boolean;
  supportDividersAndHeaders: boolean;
  strictNullSafety: boolean;
  drawerBreakpoint: 'sm' | 'md' | 'lg' | 'xl';
  drawerPlacement: 'drawer-end' | 'drawer-start';
}

export const DEFAULT_WALKER_OPTIONS: WalkerOptions = {
  mapLegacyAlignment: true,
  buttonForHashToggles: true,
  supportSubmenus: true,
  supportDividersAndHeaders: true,
  strictNullSafety: true,
  drawerBreakpoint: 'md',
  drawerPlacement: 'drawer-end',
};

export interface MenuNode {
  id: number;
  title: string;
  url: string;
  current?: boolean;
  currentAncestor?: boolean;
  disabled?: boolean;
  divider?: boolean;
  header?: boolean;
  placement?: string;
  children?: MenuNode[];
}

export const INITIAL_DEMO_MENU: MenuNode[] = [
  {
    id: 101,
    title: 'Overview',
    url: '/',
    current: true,
  },
  {
    id: 102,
    title: 'Components',
    url: '#',
    placement: 'bottom-start',
    children: [
      { id: 201, title: 'Navigation', url: '#', header: true },
      { id: 202, title: 'Navbar & Drawer', url: '/components/navbar' },
      { id: 203, title: 'Menu & Floating UI', url: '/components/menu' },
      { id: 204, title: '---', url: '#', divider: true },
      {
        id: 205,
        title: 'Theme Tokens',
        url: '#',
        children: [
          { id: 301, title: 'Expanded Colors', url: '/tokens/colors' },
          { id: 302, title: 'Dark Mode (light-dark)', url: '/tokens/dark-mode' },
        ],
      },
      { id: 206, title: 'Legacy Popper (Deprecated)', url: '#', disabled: true },
    ],
  },
  {
    id: 103,
    title: 'Account',
    url: '#',
    placement: 'bottom-end',
    children: [
      { id: 207, title: 'Profile Settings', url: '/account/profile' },
      { id: 208, title: 'API Tokens', url: '/account/tokens' },
      { id: 209, title: '---', url: '#', divider: true },
      { id: 210, title: 'Sign Out', url: '/logout' },
    ],
  },
  {
    id: 104,
    title: 'Documentation',
    url: '/docs',
  },
];

export function generateWalkerPhp(options: WalkerOptions): string {
  const legacyMapBlock = options.mapLegacyAlignment
    ? `
    /**
     * Maps legacy Bootstrap 5 alignment/direction classes (and v6 placement-* classes)
     * added in WordPress Appearance -> Menus -> CSS Classes to Floating UI data-bs-placement.
     */
    private const PLACEMENT_CLASS_MAP = [
        'dropdown-menu-start'     => 'bottom-start',
        'dropdown-menu-end'       => 'bottom-end',
        'dropdown-menu-sm-end'    => 'bottom-end',
        'dropdown-menu-md-end'    => 'bottom-end',
        'dropdown-menu-lg-end'    => 'bottom-end',
        'dropdown-menu-xl-end'    => 'bottom-end',
        'dropdown-menu-xxl-end'   => 'bottom-end',
        'dropup'                  => 'top-start',
        'dropend'                 => 'right-start',
        'dropstart'               => 'left-start',
        'placement-top'           => 'top',
        'placement-top-start'     => 'top-start',
        'placement-top-end'       => 'top-end',
        'placement-bottom'        => 'bottom',
        'placement-bottom-start'  => 'bottom-start',
        'placement-bottom-end'    => 'bottom-end',
        'placement-right-start'   => 'right-start',
        'placement-left-start'    => 'left-start',
    ];
`
    : `
    /**
     * Maps Bootstrap 6 placement-* CSS classes from WordPress Menu Item CSS Classes
     * to Floating UI data-bs-placement values.
     */
    private const PLACEMENT_CLASS_MAP = [
        'placement-top'           => 'top',
        'placement-top-start'     => 'top-start',
        'placement-top-end'       => 'top-end',
        'placement-bottom'        => 'bottom',
        'placement-bottom-start'  => 'bottom-start',
        'placement-bottom-end'    => 'bottom-end',
        'placement-right-start'   => 'right-start',
        'placement-left-start'    => 'left-start',
    ];
`;

  const dividerHeaderLogic = options.supportDividersAndHeaders
    ? `
        // Bootstrap 6 .menu dividers and headers inside submenus ($depth > 0)
        if ( $depth > 0 ) {
            if ( in_array( 'menu-divider', $classes, true ) || in_array( 'dropdown-divider', $classes, true ) || '---' === trim( (string) $menu_item->title ) ) {
                $output .= $indent . '<hr class="menu-divider">' . "\\n";
                return;
            }

            if ( in_array( 'menu-header', $classes, true ) || in_array( 'dropdown-header', $classes, true ) ) {
                $header_title = apply_filters( 'the_title', (string) ( $menu_item->title ?? '' ), $item_id );
                $header_title = apply_filters( 'nav_menu_item_title', $header_title, $menu_item, $args, $depth );
                $output .= $indent . '<h6 class="menu-header">' . esc_html( $header_title ) . '</h6>' . "\\n";
                return;
            }
        }
`
    : '';

  const buttonToggleCondition = options.buttonForHashToggles
    ? `$use_button = $has_children && ( '' === $item_url || '#' === $item_url );`
    : `$use_button = false;`;

  const submenuWrapLogic = options.supportSubmenus
    ? `        if ( $depth > 0 && $has_children ) {
            $this->open_submenu_depths[ $depth ] = true;
            $output .= $indent . '<div class="submenu">' . "\\n";
        }
`
    : '';

  const endElLogic = options.supportSubmenus
    ? `        if ( $depth === 0 ) {
            $output .= "</li>\\n";
            return;
        }

        if ( ! empty( $this->open_submenu_depths[ $depth ] ) ) {
            unset( $this->open_submenu_depths[ $depth ] );
            $output .= str_repeat( "\\t", $depth ) . "</div>\\n";
        }`
    : `        if ( $depth === 0 ) {
            $output .= "</li>\\n";
        }`;

  const argsSafeBefore = options.strictNullSafety ? `$args->before ?? ''` : `$args->before`;
  const argsSafeLinkBefore = options.strictNullSafety ? `$args->link_before ?? ''` : `$args->link_before`;
  const argsSafeLinkAfter = options.strictNullSafety ? `$args->link_after ?? ''` : `$args->link_after`;
  const argsSafeAfter = options.strictNullSafety ? `$args->after ?? ''` : `$args->after`;

  return `<?php
/**
 * Bootstrap 6 WordPress Navbar Walker
 *
 * Refactored from AlexWebLab/bootstrap-5-wordpress-navbar-walker
 * Target: Bootstrap v6.0+ (Menu + Drawer + Floating UI) & WordPress 7.0+ (PHP 8.3–8.5)
 *
 * @package Bootstrap_6_WP_Nav_Menu_Walker
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( 'Bootstrap_6_WP_Nav_Menu_Walker' ) ) :

class Bootstrap_6_WP_Nav_Menu_Walker extends Walker_Nav_Menu {

    /**
     * Tracks the current menu item across start_el() and start_lvl().
     */
    private ?object $current_item = null;

    /**
     * Tracks nested .submenu wrappers opened at $depth > 0 so end_el() closes them accurately.
     *
     * @var array<int, bool>
     */
    private array $open_submenu_depths = [];
${legacyMapBlock}
    /**
     * Starts the list before the elements are added.
     *
     * Note: Method signature intentionally omits PHP native parameter types on parent
     * arguments to stay 100% compatible with WordPress Walker_Nav_Menu::start_lvl()
     * and PHP 8+ named parameter conventions.
     *
     * @param string        $output Used to append additional content (passed by reference).
     * @param int           $depth  Depth of menu item.
     * @param stdClass|null $args   An object of wp_nav_menu() arguments.
     */
    public function start_lvl( &$output, $depth = 0, $args = null ) {
        $indent = str_repeat( "\\t", $depth );

        $menu_classes = [ 'menu' ];
        $menu_classes[] = 'depth-' . (int) $depth;

        if ( $this->current_item && ! empty( $this->current_item->classes ) && is_array( $this->current_item->classes ) ) {
            foreach ( $this->current_item->classes as $class ) {
                if ( is_string( $class ) && str_starts_with( $class, 'menu-' ) && ! in_array( $class, [ 'menu-item', 'menu-divider', 'menu-header' ], true ) ) {
                    $menu_classes[] = $class;
                }
            }
        }

        /**
         * Filters the CSS class(es) applied to a menu list element.
         */
        $class_names = implode(
            ' ',
            array_filter(
                apply_filters( 'nav_menu_submenu_css_class', $menu_classes, $args, $depth )
            )
        );

        $output .= "\\n" . $indent . '<div class="' . esc_attr( $class_names ) . '">' . "\\n";
    }

    /**
     * Ends the list of after the elements are added.
     *
     * @param string        $output Used to append additional content (passed by reference).
     * @param int           $depth  Depth of menu item.
     * @param stdClass|null $args   An object of wp_nav_menu() arguments.
     */
    public function end_lvl( &$output, $depth = 0, $args = null ) {
        $indent  = str_repeat( "\\t", $depth );
        $output .= $indent . "</div>\\n";
    }

    /**
     * Starts the element output.
     *
     * Uses WordPress 6.x/7.0+ parameter names ($data_object, $current_object_id)
     * for PHP 8.3–8.5 named parameter compatibility.
     *
     * @param string        $output            Used to append additional content (passed by reference).
     * @param WP_Post|object $data_object      Menu item data object.
     * @param int           $depth             Depth of menu item.
     * @param stdClass|null $args              An object of wp_nav_menu() arguments.
     * @param int           $current_object_id Optional. ID of the current menu item.
     */
    public function start_el( &$output, $data_object, $depth = 0, $args = null, $current_object_id = 0 ) {
        $menu_item          = $data_object;
        $this->current_item = $menu_item;
        $indent             = ( $depth > 0 ) ? str_repeat( "\\t", $depth ) : '';
        $has_children       = (bool) $this->has_children;
        $classes            = ( ! empty( $menu_item->classes ) && is_array( $menu_item->classes ) ) ? $menu_item->classes : [];
        $item_id            = (int) ( $menu_item->ID ?? 0 );
${dividerHeaderLogic}
        $is_disabled = in_array( 'disabled', $classes, true );
        $is_active   = (bool) (
            ! empty( $menu_item->current ) ||
            ! empty( $menu_item->current_item_ancestor ) ||
            in_array( 'current_page_parent', $classes, true ) ||
            in_array( 'current-post-ancestor', $classes, true )
        );

        // Top-level navbar items live inside <ul class="navbar-nav"> as <li class="nav-item">.
        // Strip WordPress's built-in 'menu-item' class on <li> because Bootstrap 6 defines .menu-item { width: 100%; },
        // which would otherwise force horizontal desktop nav items to wrap/stack vertically.
        // Submenu items live inside <div class="menu"> directly as <a class="menu-item"> or <div class="submenu">.
        if ( 0 === $depth ) {
            $li_classes = array_merge(
                array_diff( $classes, [ 'menu-item' ] ),
                [
                    'nav-item',
                    'nav-item-' . $item_id,
                ]
            );

            $filtered_li_classes = apply_filters( 'nav_menu_css_class', array_filter( $li_classes ), $menu_item, $args, $depth );
            $li_class_attr       = $filtered_li_classes ? ' class="' . esc_attr( implode( ' ', $filtered_li_classes ) ) . '"' : '';

            $li_id      = apply_filters( 'nav_menu_item_id', 'menu-item-' . $item_id, $menu_item, $args, $depth );
            $li_id_attr = ( is_string( $li_id ) && '' !== $li_id ) ? ' id="' . esc_attr( $li_id ) . '"' : '';

            $output .= $indent . '<li' . $li_id_attr . $li_class_attr . '>' . "\\n";
        }
${submenuWrapLogic}
        $item_url = is_string( $menu_item->url ?? null ) ? trim( $menu_item->url ) : '';
        ${buttonToggleCondition}

        $atts = [];
        if ( ! $use_button ) {
            $atts['title']  = ! empty( $menu_item->attr_title ) ? (string) $menu_item->attr_title : '';
            $atts['target'] = ! empty( $menu_item->target ) ? (string) $menu_item->target : '';
            if ( '_blank' === $atts['target'] && empty( $menu_item->xfn ) ) {
                $atts['rel'] = 'noopener';
            } else {
                $atts['rel'] = ! empty( $menu_item->xfn ) ? (string) $menu_item->xfn : '';
            }
            $atts['href'] = ( '' !== $item_url && ! $is_disabled ) ? $item_url : '';
        } else {
            $atts['type'] = 'button';
        }

        // Bootstrap 6 Menu component: .nav-link at top level, .menu-item inside .menu
        $link_classes = [ ( 0 === $depth ) ? 'nav-link' : 'menu-item' ];
        if ( $is_active ) {
            $link_classes[] = 'active';
        }
        if ( $is_disabled ) {
            $link_classes[] = 'disabled';
        }

        $atts['class'] = implode( ' ', $link_classes );

        if ( ! empty( $menu_item->current ) ) {
            $atts['aria-current'] = ( 0 === $depth ) ? 'page' : 'true';
        }

        if ( $is_disabled ) {
            $atts['aria-disabled'] = 'true';
            $atts['tabindex']      = '-1';
        }

        if ( $has_children ) {
            if ( ! $use_button ) {
                $atts['role'] = 'button';
            }
            $atts['data-bs-toggle'] = 'menu';
            $atts['aria-expanded']  = 'false';

            $placement = $this->resolve_placement( $classes );
            if ( '' !== $placement ) {
                $atts['data-bs-placement'] = $placement;
            }
        }

        /**
         * Filters the HTML attributes applied to a menu item's anchor or toggle button element.
         */
        $atts = apply_filters( 'nav_menu_link_attributes', $atts, $menu_item, $args, $depth );

        $attributes = '';
        foreach ( $atts as $attr => $value ) {
            if ( is_scalar( $value ) && '' !== (string) $value ) {
                $escaped     = ( 'href' === $attr ) ? esc_url( (string) $value ) : esc_attr( (string) $value );
                $attributes .= ' ' . esc_attr( $attr ) . '="' . $escaped . '"';
            }
        }

        $title = apply_filters( 'the_title', (string) ( $menu_item->title ?? '' ), $item_id );
        $title = apply_filters( 'nav_menu_item_title', $title, $menu_item, $args, $depth );

        $tag          = $use_button ? 'button' : 'a';
        $item_output  = ${argsSafeBefore};
        $item_output .= '<' . $tag . $attributes . '>';
        $item_output .= ${argsSafeLinkBefore} . $title . ${argsSafeLinkAfter};
        $item_output .= '</' . $tag . '>';
        $item_output .= ${argsSafeAfter};

        $output .= ( $depth > 0 ? $indent : $indent . "\\t" ) . apply_filters( 'walker_nav_menu_start_el', $item_output, $menu_item, $depth, $args ) . "\\n";
    }

    /**
     * Ends the element output, if needed.
     *
     * @param string         $output            Used to append additional content (passed by reference).
     * @param WP_Post|object $data_object       Menu item data object.
     * @param int            $depth             Depth of menu item.
     * @param stdClass|null  $args              An object of wp_nav_menu() arguments.
     * @param int            $current_object_id Optional. ID of the current menu item.
     */
    public function end_el( &$output, $data_object, $depth = 0, $args = null, $current_object_id = 0 ) {
${endElLogic}
    }

    /**
     * Resolves a Floating UI data-bs-placement attribute from menu item CSS classes.
     *
     * @param array<int, mixed> $classes Menu item CSS classes.
     */
    private function resolve_placement( array $classes ): string {
        foreach ( $classes as $class ) {
            if ( is_string( $class ) && isset( self::PLACEMENT_CLASS_MAP[ $class ] ) ) {
                return self::PLACEMENT_CLASS_MAP[ $class ];
            }
        }

        return '';
    }
}

endif;
`;
}

export function generateHeaderTemplatePhp(options: WalkerOptions): string {
  const depth = options.supportSubmenus ? 3 : 2;
  return `<?php
/**
 * Bootstrap 6 Navbar Template (header.php)
 * Uses native <dialog class="drawer"> + ${options.drawerBreakpoint}:navbar-expand + .menu
 */
?>
<nav class="navbar ${options.drawerBreakpoint}:navbar-expand w-100 bg-1">
    <div class="container-fluid">
        <a class="navbar-brand" href="<?php echo esc_url( home_url( '/' ) ); ?>">
            <?php bloginfo( 'name' ); ?>
        </a>

        <button
            class="btn-icon navbar-toggler"
            type="button"
            data-bs-toggle="drawer"
            data-bs-target="#mainNavbarDrawer"
            aria-controls="mainNavbarDrawer"
            aria-label="<?php esc_attr_e( 'Toggle navigation', 'your-textdomain' ); ?>"
        >
            <span class="navbar-toggler-icon" aria-hidden="true"></span>
        </button>

        <dialog
            class="drawer ${options.drawerPlacement}"
            id="mainNavbarDrawer"
            aria-labelledby="mainNavbarDrawerLabel"
        >
            <div class="drawer-header">
                <h5 class="drawer-title" id="mainNavbarDrawerLabel">
                    <?php esc_html_e( 'Menu', 'your-textdomain' ); ?>
                </h5>
                <button
                    type="button"
                    class="btn-close"
                    data-bs-dismiss="drawer"
                    aria-label="<?php esc_attr_e( 'Close', 'your-textdomain' ); ?>"
                ></button>
            </div>

            <div class="drawer-body mb-2 ${options.drawerBreakpoint}:mb-0">
                <?php
                wp_nav_menu( [
                    'theme_location' => 'main-menu',
                    'container'      => false,
                    'menu_class'     => '',
                    'fallback_cb'    => '__return_false',
                    'items_wrap'     => '<ul id="%1$s" class="navbar-nav ${options.drawerBreakpoint}:flex-row me-auto %2$s">%3$s</ul>',
                    'depth'          => ${depth},
                    'walker'         => new Bootstrap_6_WP_Nav_Menu_Walker(),
                ] );
                ?>
            </div>
        </dialog>
    </div>
</nav>
`;
}

export function generateFunctionsSetupPhp(): string {
  return `<?php
/**
 * WordPress 7.0+ Theme Setup for Bootstrap 6 Navbar Walker
 * Add this to your theme's functions.php
 */

declare(strict_types=1);

require_once get_template_directory() . '/inc/class-bootstrap-6-navwalker.php';

/**
 * Register navigation menu locations.
 */
add_action( 'after_setup_theme', static function (): void {
    register_nav_menus( [
        'main-menu' => __( 'Main Menu', 'your-textdomain' ),
    ] );
} );

/**
 * Enqueue Bootstrap 6 CSS and ESM-only JavaScript (including Floating UI in bundle).
 * WordPress 6.5+ / 7.0+ native Script Modules API automatically renders <script type="module">.
 */
add_action( 'wp_enqueue_scripts', static function (): void {
    wp_enqueue_style(
        'bootstrap-6',
        'https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.2/dist/css/bootstrap.min.css',
        [],
        '6.0.0-alpha.2'
    );

    if ( function_exists( 'wp_enqueue_script_module' ) ) {
        wp_enqueue_script_module(
            'bootstrap-6-bundle',
            'https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.2/dist/js/bootstrap.bundle.min.js',
            [],
            '6.0.0-alpha.2'
        );
    }
} );
`;
}

export function renderSimulatedHtml(
  nodes: MenuNode[],
  options: WalkerOptions
): string {
  const lines: string[] = [];
  lines.push(`<nav class="navbar ${options.drawerBreakpoint}:navbar-expand w-100 bg-1">`);
  lines.push(`  <div class="container-fluid">`);
  lines.push(`    <a class="navbar-brand" href="/">Brand</a>`);
  lines.push(
    `    <button class="btn-icon navbar-toggler" type="button" data-bs-toggle="drawer" data-bs-target="#mainNavbarDrawer" aria-controls="mainNavbarDrawer" aria-label="Toggle navigation">`
  );
  lines.push(`      <span class="navbar-toggler-icon" aria-hidden="true"></span>`);
  lines.push(`    </button>`);
  lines.push(
    `    <dialog class="drawer ${options.drawerPlacement}" id="mainNavbarDrawer" aria-labelledby="mainNavbarDrawerLabel">`
  );
  lines.push(`      <div class="drawer-header">`);
  lines.push(`        <h5 class="drawer-title" id="mainNavbarDrawerLabel">Menu</h5>`);
  lines.push(
    `        <button type="button" class="btn-close" data-bs-dismiss="drawer" aria-label="Close"></button>`
  );
  lines.push(`      </div>`);
  lines.push(`      <div class="drawer-body mb-2 ${options.drawerBreakpoint}:mb-0">`);
  lines.push(`        <ul id="menu-main-menu" class="navbar-nav ${options.drawerBreakpoint}:flex-row me-auto">`);

  const renderMenuChildren = (children: MenuNode[], depth: number, indent: string) => {
    lines.push(`${indent}<div class="menu depth-${depth - 1}">`);
    for (const child of children) {
      if (options.supportDividersAndHeaders && child.divider) {
        lines.push(`${indent}  <hr class="menu-divider">`);
        continue;
      }
      if (options.supportDividersAndHeaders && child.header) {
        lines.push(`${indent}  <h6 class="menu-header">${child.title}</h6>`);
        continue;
      }

      const hasSub = options.supportSubmenus && Boolean(child.children && child.children.length > 0);
      const cls = ['menu-item'];
      if (child.current || child.currentAncestor) cls.push('active');
      if (child.disabled) cls.push('disabled');

      const attrs: string[] = [];
      const useBtn = options.buttonForHashToggles && hasSub && (child.url === '#' || child.url === '');
      if (useBtn) {
        attrs.push(`type="button"`);
      } else if (!child.disabled && child.url) {
        attrs.push(`href="${child.url}"`);
      }
      attrs.push(`class="${cls.join(' ')}"`);
      if (child.current) attrs.push(`aria-current="true"`);
      if (child.disabled) {
        attrs.push(`aria-disabled="true"`);
        attrs.push(`tabindex="-1"`);
      }

      if (hasSub) {
        lines.push(`${indent}  <div class="submenu">`);
        if (!useBtn) attrs.push(`role="button"`);
        attrs.push(`data-bs-toggle="menu"`);
        attrs.push(`aria-expanded="false"`);
        if (child.placement) attrs.push(`data-bs-placement="${child.placement}"`);
        const tag = useBtn ? 'button' : 'a';
        lines.push(`${indent}    <${tag} ${attrs.join(' ')}>${child.title}</${tag}>`);
        renderMenuChildren(child.children!, depth + 1, `${indent}    `);
        lines.push(`${indent}  </div>`);
      } else {
        lines.push(`${indent}  <a ${attrs.join(' ')}>${child.title}</a>`);
      }
    }
    lines.push(`${indent}</div>`);
  };

  for (const item of nodes) {
    const hasChildren = Boolean(item.children && item.children.length > 0);
    lines.push(`          <li id="menu-item-${item.id}" class="nav-item nav-item-${item.id}">`);

    const cls = ['nav-link'];
    if (item.current || item.currentAncestor) cls.push('active');
    if (item.disabled) cls.push('disabled');

    const useBtn = options.buttonForHashToggles && hasChildren && (item.url === '#' || item.url === '');
    const attrs: string[] = [];
    if (useBtn) {
      attrs.push(`type="button"`);
    } else if (!item.disabled && item.url) {
      attrs.push(`href="${item.url}"`);
    }
    attrs.push(`class="${cls.join(' ')}"`);
    if (item.current) attrs.push(`aria-current="page"`);
    if (hasChildren) {
      if (!useBtn) attrs.push(`role="button"`);
      attrs.push(`data-bs-toggle="menu"`);
      attrs.push(`aria-expanded="false"`);
      if (item.placement) attrs.push(`data-bs-placement="${item.placement}"`);
    }
    const tag = useBtn ? 'button' : 'a';
    lines.push(`            <${tag} ${attrs.join(' ')}>${item.title}</${tag}>`);

    if (hasChildren) {
      renderMenuChildren(item.children!, 1, `            `);
    }

    lines.push(`          </li>`);
  }

  lines.push(`        </ul>`);
  lines.push(`      </div>`);
  lines.push(`    </dialog>`);
  lines.push(`  </div>`);
  lines.push(`</nav>`);

  return lines.join('\n');
}
