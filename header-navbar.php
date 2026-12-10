<?php
/**
 * Bootstrap 6 Navbar Template (header-navbar.php)
 * Uses native <dialog class="drawer"> + md:navbar-expand + .menu
 */
?>
<nav class="navbar md:navbar-expand w-100 bg-1">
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
			class="drawer drawer-end"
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

			<div class="drawer-body mb-2 md:mb-0">
				<?php
				wp_nav_menu( [
					'theme_location' => 'main-menu',
					'container'      => false,
					'menu_class'     => '',
					'fallback_cb'    => '__return_false',
					'items_wrap'     => '<ul id="%1$s" class="navbar-nav md:flex-row me-auto %2$s">%3$s</ul>',
					'depth'          => 3,
					'walker'         => new Bootstrap_6_WP_Nav_Menu_Walker(),
				] );
				?>
			</div>
		</dialog>
	</div>
</nav>
