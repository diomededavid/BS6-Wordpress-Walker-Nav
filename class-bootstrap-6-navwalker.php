<?php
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

	/**
	 * Maps legacy Bootstrap 5 alignment/direction classes (and v6 placement-* classes)
	 * added in WordPress Appearance -> Menus -> CSS Classes to Floating UI data-bs-placement.
	 */
	private const PLACEMENT_CLASS_MAP = [
		'dropdown-menu-start'    => 'bottom-start',
		'dropdown-menu-end'      => 'bottom-end',
		'dropdown-menu-sm-end'   => 'bottom-end',
		'dropdown-menu-md-end'   => 'bottom-end',
		'dropdown-menu-lg-end'   => 'bottom-end',
		'dropdown-menu-xl-end'   => 'bottom-end',
		'dropdown-menu-xxl-end'  => 'bottom-end',
		'dropup'                 => 'top-start',
		'dropend'                => 'right-start',
		'dropstart'              => 'left-start',
		'placement-top'          => 'top',
		'placement-top-start'    => 'top-start',
		'placement-top-end'      => 'top-end',
		'placement-bottom'       => 'bottom',
		'placement-bottom-start' => 'bottom-start',
		'placement-bottom-end'   => 'bottom-end',
		'placement-right-start'  => 'right-start',
		'placement-left-start'   => 'left-start',
	];

	/**
	 * Starts the list before the elements are added.
	 *
	 * Method signature omits PHP native parameter types on parent arguments to remain
	 * 100% compatible with WordPress Walker_Nav_Menu::start_lvl() and PHP 8+ named parameters.
	 *
	 * @param string        $output Used to append additional content (passed by reference).
	 * @param int           $depth  Depth of menu item.
	 * @param stdClass|null $args   An object of wp_nav_menu() arguments.
	 */
	public function start_lvl( &$output, $depth = 0, $args = null ) {
		$indent = str_repeat( "\t", $depth );

		$menu_classes   = [ 'menu' ];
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

		$output .= "\n" . $indent . '<div class="' . esc_attr( $class_names ) . '">' . "\n";
	}

	/**
	 * Ends the list after the elements are added.
	 *
	 * @param string        $output Used to append additional content (passed by reference).
	 * @param int           $depth  Depth of menu item.
	 * @param stdClass|null $args   An object of wp_nav_menu() arguments.
	 */
	public function end_lvl( &$output, $depth = 0, $args = null ) {
		$indent  = str_repeat( "\t", $depth );
		$output .= $indent . "</div>\n";
	}

	/**
	 * Starts the element output.
	 *
	 * Uses WordPress 6.x/7.0+ parameter names ($data_object, $current_object_id)
	 * for PHP 8.3–8.5 named parameter compatibility.
	 *
	 * @param string         $output            Used to append additional content (passed by reference).
	 * @param WP_Post|object $data_object       Menu item data object.
	 * @param int            $depth             Depth of menu item.
	 * @param stdClass|null  $args              An object of wp_nav_menu() arguments.
	 * @param int            $current_object_id Optional. ID of the current menu item.
	 */
	public function start_el( &$output, $data_object, $depth = 0, $args = null, $current_object_id = 0 ) {
		$menu_item          = $data_object;
		$this->current_item = $menu_item;
		$indent             = ( $depth > 0 ) ? str_repeat( "\t", $depth ) : '';
		$has_children       = (bool) $this->has_children;
		$classes            = ( ! empty( $menu_item->classes ) && is_array( $menu_item->classes ) ) ? $menu_item->classes : [];
		$item_id            = (int) ( $menu_item->ID ?? 0 );

		// Bootstrap 6 .menu dividers and headers inside submenus ($depth > 0).
		if ( $depth > 0 ) {
			if ( in_array( 'menu-divider', $classes, true ) || in_array( 'dropdown-divider', $classes, true ) || '---' === trim( (string) ( $menu_item->title ?? '' ) ) ) {
				$output .= $indent . '<hr class="menu-divider">' . "\n";
				return;
			}

			if ( in_array( 'menu-header', $classes, true ) || in_array( 'dropdown-header', $classes, true ) ) {
				$header_title = apply_filters( 'the_title', (string) ( $menu_item->title ?? '' ), $item_id );
				$header_title = apply_filters( 'nav_menu_item_title', $header_title, $menu_item, $args, $depth );
				$output      .= $indent . '<h6 class="menu-header">' . esc_html( $header_title ) . '</h6>' . "\n";
				return;
			}
		}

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

			$output .= $indent . '<li' . $li_id_attr . $li_class_attr . '>' . "\n";
		}

		if ( $depth > 0 && $has_children ) {
			$this->open_submenu_depths[ $depth ] = true;
			$output                             .= $indent . '<div class="submenu">' . "\n";
		}

		$item_url   = is_string( $menu_item->url ?? null ) ? trim( $menu_item->url ) : '';
		$use_button = $has_children && ( '' === $item_url || '#' === $item_url );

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

		// Bootstrap 6 Menu component: .nav-link at top level, .menu-item inside .menu.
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
		$item_output  = $args->before ?? '';
		$item_output .= '<' . $tag . $attributes . '>';
		$item_output .= ( $args->link_before ?? '' ) . $title . ( $args->link_after ?? '' );
		$item_output .= '</' . $tag . '>';
		$item_output .= $args->after ?? '';

		$output .= ( $depth > 0 ? $indent : $indent . "\t" ) . apply_filters( 'walker_nav_menu_start_el', $item_output, $menu_item, $depth, $args ) . "\n";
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
		if ( 0 === $depth ) {
			$output .= "</li>\n";
			return;
		}

		if ( ! empty( $this->open_submenu_depths[ $depth ] ) ) {
			unset( $this->open_submenu_depths[ $depth ] );
			$output .= str_repeat( "\t", $depth ) . "</div>\n";
		}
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
