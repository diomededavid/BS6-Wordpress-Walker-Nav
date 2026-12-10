<?php
/**
 * WordPress 7.0+ Theme Setup for Bootstrap 6 Navbar Walker
 * Drop into your theme's functions.php (or include from it).
 */

$navwalker_paths = [
	dirname( __DIR__ ) . '/partials/class-bootstrap-6-navwalker.php',
	function_exists( 'get_theme_file_path' ) ? get_theme_file_path( 'partials/class-bootstrap-6-navwalker.php' ) : '',
];

foreach ( $navwalker_paths as $path ) {
	if ( $path && file_exists( $path ) ) {
		require_once $path;
		break;
	}
}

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
