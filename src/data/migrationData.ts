export type DiffCategory = 'all' | 'bootstrap6' | 'wordpress-php8' | 'bugs-a11y';

export interface DiffChangeBlock {
  id: string;
  title: string;
  category: Exclude<DiffCategory, 'all'>;
  categoryLabel: string;
  summary: string;
  before: string;
  after: string;
}

export interface MigrationAuditRow {
  area: string;
  legacyBs5: string;
  refactoredBs6: string;
  impact: string;
}

export const ORIGINAL_BS5_WALKER_CODE = `<?php
// bootstrap 5 wp_nav_menu walker
class bootstrap_5_wp_nav_menu_walker extends Walker_Nav_menu
{
  private $current_item;
  private $dropdown_menu_alignment_values = [
    'dropdown-menu-start',
    'dropdown-menu-end',
    'dropdown-menu-sm-start',
    'dropdown-menu-sm-end',
    'dropdown-menu-md-start',
    'dropdown-menu-md-end',
    'dropdown-menu-lg-start',
    'dropdown-menu-lg-end',
    'dropdown-menu-xl-start',
    'dropdown-menu-xl-end',
    'dropdown-menu-xxl-start',
    'dropdown-menu-xxl-end'
  ];

  function start_lvl(&$output, $depth = 0, $args = null)
  {
    $dropdown_menu_class[] = '';
    foreach($this->current_item->classes as $class) {
      if(in_array($class, $this->dropdown_menu_alignment_values)) {
        $dropdown_menu_class[] = $class;
      }
    }
    $indent = str_repeat("\\t", $depth);
    $submenu = ($depth > 0) ? ' sub-menu' : '';
    $output .= "\\n$indent<ul class=\\"dropdown-menu$submenu " . esc_attr(implode(" ",$dropdown_menu_class)) . " depth_$depth\\">\\n";
  }

  function start_el(&$output, $item, $depth = 0, $args = null, $id = 0)
  {
    $this->current_item = $item;

    $indent = ($depth) ? str_repeat("\\t", $depth) : '';

    $li_attributes = '';
    $class_names = $value = '';

    $classes = empty($item->classes) ? array() : (array) $item->classes;

    $classes[] = ($args->walker->has_children) ? 'dropdown' : '';
    $classes[] = 'nav-item';
    $classes[] = 'nav-item-' . $item->ID;
    if ($depth && $args->walker->has_children) {
      $classes[] = 'dropdown-menu dropdown-menu-end';
    }

    $class_names = join(' ', apply_filters('nav_menu_css_class', array_filter($classes), $item, $args));
    $class_names = ' class="' . esc_attr($class_names) . '"';

    $id = apply_filters('nav_menu_item_id', 'menu-item-' . $item->ID, $item, $args);
    $id = strlen($id) ? ' id="' . esc_attr($id) . '"' : '';

    $output .= $indent . '<li ' . $id . $value . $class_names . $li_attributes . '>';

    $attributes = !empty($item->attr_title) ? ' title="' . esc_attr($item->attr_title) . '"' : '';
    $attributes .= !empty($item->target) ? ' target="' . esc_attr($item->target) . '"' : '';
    $attributes .= !empty($item->xfn) ? ' rel="' . esc_attr($item->xfn) . '"' : '';
    $attributes .= !empty($item->url) ? ' href="' . esc_attr($item->url) . '"' : '';

    $active_class = ($item->current || $item->current_item_ancestor || in_array("current_page_parent", $item->classes, true) || in_array("current-post-ancestor", $item->classes, true)) ? 'active' : '';
    $nav_link_class = ( $depth > 0 ) ? 'dropdown-item ' : 'nav-link ';
    $attributes .= ( $args->walker->has_children ) ? ' class="'. $nav_link_class . $active_class . ' dropdown-toggle" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"' : ' class="'. $nav_link_class . $active_class . '"';

    $item_output = $args->before;
    $item_output .= '<a' . $attributes . '>';
    $item_output .= $args->link_before . apply_filters('the_title', $item->title, $item->ID) . $args->link_after;
    $item_output .= '</a>';
    $item_output .= $args->after;

    $output .= apply_filters('walker_nav_menu_start_el', $item_output, $item, $depth, $args);
  }
}`;

export const DIFF_CHANGE_BLOCKS: DiffChangeBlock[] = [
  {
    id: 'menu-container',
    title: 'Replace <ul class="dropdown-menu"> with Bootstrap 6 <div class="menu">',
    category: 'bootstrap6',
    categoryLabel: 'Bootstrap 6 Markup',
    summary:
      'Bootstrap 6 replaces the Dropdown component with the Menu component (.menu, .menu-item, .submenu) powered by Floating UI. Submenus use a flatter <div> structure with matching end_lvl() and end_el().',
    before: `function start_lvl(&$output, $depth = 0, $args = null)
{
  $dropdown_menu_class[] = '';
  foreach($this->current_item->classes as $class) {
    if(in_array($class, $this->dropdown_menu_alignment_values)) {
      $dropdown_menu_class[] = $class;
    }
  }
  $indent = str_repeat("\\t", $depth);
  $submenu = ($depth > 0) ? ' sub-menu' : '';
  $output .= "\\n$indent<ul class=\\"dropdown-menu$submenu " . esc_attr(implode(" ",$dropdown_menu_class)) . " depth_$depth\\">\\n";
}`,
    after: `public function start_lvl( &$output, $depth = 0, $args = null ) {
    $indent       = str_repeat( "\\t", $depth );
    $menu_classes = [ 'menu', 'depth-' . (int) $depth ];
    // ...copy menu-* modifier classes safely...
    $class_names  = implode( ' ', array_filter( apply_filters( 'nav_menu_submenu_css_class', $menu_classes, $args, $depth ) ) );
    $output      .= "\\n" . $indent . '<div class="' . esc_attr( $class_names ) . '">' . "\\n";
}

public function end_lvl( &$output, $depth = 0, $args = null ) {
    $output .= str_repeat( "\\t", $depth ) . "</div>\\n";
}`,
  },
  {
    id: 'php8-signature',
    title: 'Align start_el() & end_el() signatures with WordPress 7.0 / PHP 8.3–8.5',
    category: 'wordpress-php8',
    categoryLabel: 'WordPress 7 / PHP 8+',
    summary:
      'Matches parent Walker_Nav_Menu parameter names ($data_object, $current_object_id) for PHP 8+ named-argument safety, removes deprecated implicit null/dynamic property access, and applies null-coalescing on $args properties.',
    before: `class bootstrap_5_wp_nav_menu_walker extends Walker_Nav_menu
{
  private $current_item;
  ...
  function start_el(&$output, $item, $depth = 0, $args = null, $id = 0)`,
    after: `class Bootstrap_6_WP_Nav_Menu_Walker extends Walker_Nav_Menu {
    private ?object $current_item = null;
    private array $open_submenu_depths = [];

    public function start_el( &$output, $data_object, $depth = 0, $args = null, $current_object_id = 0 )`,
  },
  {
    id: 'toggle-placement',
    title: 'Swap data-bs-toggle="dropdown" and alignment classes for Menu + Floating UI',
    category: 'bootstrap6',
    categoryLabel: 'Bootstrap 6 Markup',
    summary:
      'Removes .dropdown wrapper and .dropdown-toggle class (both removed in Bootstrap 6). Uses data-bs-toggle="menu", native <button> for # hash toggles, and converts legacy dropdown-menu-end / dropup classes to data-bs-placement.',
    before: `$classes[] = ($args->walker->has_children) ? 'dropdown' : '';
...
$nav_link_class = ( $depth > 0 ) ? 'dropdown-item ' : 'nav-link ';
$attributes .= ( $args->walker->has_children )
  ? ' class="'. $nav_link_class . $active_class . ' dropdown-toggle" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"'
  : ' class="'. $nav_link_class . $active_class . '"';`,
    after: `$link_classes = [ ( 0 === $depth ) ? 'nav-link' : 'menu-item' ];
if ( $is_active )   { $link_classes[] = 'active'; }
if ( $is_disabled ) { $link_classes[] = 'disabled'; }

if ( $has_children ) {
    $atts['data-bs-toggle'] = 'menu';
    $atts['aria-expanded']  = 'false';
    $placement = $this->resolve_placement( $classes );
    if ( '' !== $placement ) {
        $atts['data-bs-placement'] = $placement;
    }
}`,
  },
  {
    id: 'nested-submenu-bug',
    title: 'Strip colliding WordPress .menu-item on <li> & fix nested .submenu containers',
    category: 'bugs-a11y',
    categoryLabel: 'Bug Fixes & A11y',
    summary:
      'WordPress core injects "menu-item" on every <li>, which collides with Bootstrap 6\'s .menu-item { width: 100%; } and forces desktop nav items to stack vertically. The refactored walker strips "menu-item" from top-level <li> elements and wraps nested parents in <div class="submenu">.',
    before: `if ($depth && $args->walker->has_children) {
  $classes[] = 'dropdown-menu dropdown-menu-end';
}
// WordPress leaves 'menu-item' on every top-level <li>`,
    after: `if ( 0 === $depth ) {
    $li_classes = array_merge(
        array_diff( $classes, [ 'menu-item' ] ),
        [ 'nav-item', 'nav-item-' . $item_id ]
    );
}
if ( $depth > 0 && $has_children ) {
    $this->open_submenu_depths[ $depth ] = true;
    $output .= $indent . '<div class="submenu">' . "\\n";
}`,
  },
  {
    id: 'wp-filters-a11y',
    title: 'Restore WordPress core filters & WCAG aria-current attributes',
    category: 'wordpress-php8',
    categoryLabel: 'WordPress 7 / PHP 8+',
    summary:
      'Restores missing nav_menu_link_attributes and nav_menu_item_title filters, passes the 4th $depth argument to nav_menu_css_class and nav_menu_item_id, escapes URLs via esc_url(), and adds aria-current="page" / "true".',
    before: `$attributes .= !empty($item->url) ? ' href="' . esc_attr($item->url) . '"' : '';
...
$item_output .= $args->link_before . apply_filters('the_title', $item->title, $item->ID) . $args->link_after;`,
    after: `if ( ! empty( $menu_item->current ) ) {
    $atts['aria-current'] = ( 0 === $depth ) ? 'page' : 'true';
}
$atts = apply_filters( 'nav_menu_link_attributes', $atts, $menu_item, $args, $depth );
// Escapes href via esc_url(), other attributes via esc_attr()
$title = apply_filters( 'the_title', (string) ( $menu_item->title ?? '' ), $item_id );
$title = apply_filters( 'nav_menu_item_title', $title, $menu_item, $args, $depth );`,
  },
  {
    id: 'navbar-drawer-esm',
    title: 'Migrate header.php navbar collapse to <dialog class="drawer"> & ESM Script Modules',
    category: 'bootstrap6',
    categoryLabel: 'Bootstrap 6 Markup',
    summary:
      'Bootstrap 6 replaces .collapse.navbar-collapse with the native <dialog class="drawer">, switches .navbar-expand-md to md:navbar-expand, drops .navbar-light/.navbar-dark, and requires type="module" JS (via wp_enqueue_script_module).',
    before: `<nav class="navbar navbar-expand-md navbar-light bg-light">
  <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#main-menu">...</button>
  <div class="collapse navbar-collapse" id="main-menu">
    <?php wp_nav_menu([...]); ?>
  </div>
</nav>`,
    after: `<nav class="navbar md:navbar-expand bg-1">
  <button class="btn-icon navbar-toggler" data-bs-toggle="drawer" data-bs-target="#mainNavbarDrawer">...</button>
  <dialog class="drawer drawer-end" id="mainNavbarDrawer">
    <div class="drawer-header">...</div>
    <div class="drawer-body mb-2 md:mb-0">
      <?php wp_nav_menu(['walker' => new Bootstrap_6_WP_Nav_Menu_Walker()]); ?>
    </div>
  </dialog>
</nav>`,
  },
];

export const MIGRATION_AUDIT_ROWS: MigrationAuditRow[] = [
  {
    area: 'Dropdown / Menu Container',
    legacyBs5: '<ul class="dropdown-menu">',
    refactoredBs6: '<div class="menu">',
    impact: 'Menu component replaces Dropdowns; flatter semantic DOM.',
  },
  {
    area: 'Menu Item Link',
    legacyBs5: '<li><a class="dropdown-item">',
    refactoredBs6: '<a class="menu-item">',
    impact: 'No <li> wrapper needed inside <div class="menu">.',
  },
  {
    area: 'Submenu Nesting',
    legacyBs5: '.sub-menu + broken .dropdown-menu on <li>',
    refactoredBs6: '<div class="submenu"> + <div class="menu">',
    impact: 'Native keyboard/hover/click submenu support in v6.',
  },
  {
    area: 'Toggle Attribute & Classes',
    legacyBs5: 'class="... dropdown-toggle" data-bs-toggle="dropdown"',
    refactoredBs6: 'data-bs-toggle="menu" (no .dropdown/.dropdown-toggle)',
    impact: 'Wrapper .dropdown and .dropdown-toggle removed in v6.',
  },
  {
    area: 'Positioning & Alignment',
    legacyBs5: 'Popper.js + .dropdown-menu-end / .dropup',
    refactoredBs6: 'Floating UI + data-bs-placement="bottom-end"',
    impact: 'Legacy WP menu classes auto-mapped for backwards compat.',
  },
  {
    area: 'Responsive Navbar Collapse',
    legacyBs5: '.navbar-expand-md + .collapse.navbar-collapse',
    refactoredBs6: 'md:navbar-expand + <dialog class="drawer">',
    impact: 'Uses native <dialog> top-layer focus trap & backdrop.',
  },
  {
    area: 'Navbar Color Schemes',
    legacyBs5: '.navbar-light .bg-light / .navbar-dark',
    refactoredBs6: 'bg-1 / data-bs-theme="dark"',
    impact: 'Legacy navbar-light/dark removed in Bootstrap 6.',
  },
  {
    area: 'JavaScript Loading (WP 7.0)',
    legacyBs5: 'wp_enqueue_script() (UMD / IIFE)',
    refactoredBs6: 'wp_enqueue_script_module() (ESM-only)',
    impact: 'Bootstrap 6 JS is ESM-only and requires type="module".',
  },
  {
    area: 'Walker Method Signature',
    legacyBs5: 'start_el(&$output, $item, $depth, $args, $id)',
    refactoredBs6: 'start_el(&$output, $data_object, $depth, $args, $current_object_id)',
    impact: 'PHP 8.3–8.5 named parameter and strict null-safety compliance.',
  },
];
