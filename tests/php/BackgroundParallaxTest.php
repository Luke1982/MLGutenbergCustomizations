<?php

declare(strict_types=1);

use PHPUnit\Framework\TestCase;

/**
 * Tests for the mlBgParallax attribute → data attribute for the frontend engine.
 */
final class BackgroundParallaxTest extends TestCase {
	private ML_Gutenberg_Customizations $plugin;

	private const IMAGE = array( 'background' => array( 'backgroundImage' => array( 'url' => 'https://example.com/a.jpg' ) ) );

	protected function setUp(): void {
		$this->plugin = new ML_Gutenberg_Customizations();
	}

	private function render( array $attrs, string $block_content = '<div class="wp-block-group">Hi</div>' ): string {
		return $this->plugin->apply_bg_parallax( $block_content, array( 'attrs' => $attrs ) );
	}

	private function settings( string $html ): array {
		preg_match( '/data-ml-bg-parallax="([^"]+)"/', $html, $matches );
		$this->assertNotEmpty( $matches[1] ?? '', 'data-ml-bg-parallax not found in: ' . $html );
		$decoded = json_decode( html_entity_decode( $matches[1] ), true );
		$this->assertIsArray( $decoded );
		return $decoded;
	}

	public function test_attribute_is_registered(): void {
		$args = $this->plugin->register_bg_parallax_attribute( array() );

		$this->assertSame( array( 'type' => 'object' ), $args['attributes']['mlBgParallax'] );
	}

	public function test_switched_off_is_untouched(): void {
		$block_content = '<div class="wp-block-group">Hi</div>';

		$this->assertSame( $block_content, $this->render( array( 'mlBgParallax' => array( 'enabled' => false ), 'style' => self::IMAGE ), $block_content ) );
	}

	public function test_without_a_background_image_is_untouched(): void {
		$block_content = '<div class="wp-block-group">Hi</div>';

		$this->assertSame( $block_content, $this->render( array( 'mlBgParallax' => array( 'enabled' => true ) ), $block_content ) );
	}

	public function test_marks_the_block_with_its_settings(): void {
		$html = $this->render( array( 'mlBgParallax' => array( 'enabled' => true, 'speed' => 0.25 ), 'style' => self::IMAGE ) );

		$this->assertStringContainsString( 'class="wp-block-group ml-bg-parallax"', $html );
		$this->assertSame( array( 'enabled' => true, 'speed' => 0.25 ), $this->settings( $html ) );
	}

	public function test_speed_is_clamped_and_defaults(): void {
		$fast = $this->settings( $this->render( array( 'mlBgParallax' => array( 'enabled' => true, 'speed' => 5 ), 'style' => self::IMAGE ) ) );
		$none = $this->settings( $this->render( array( 'mlBgParallax' => array( 'enabled' => true ), 'style' => self::IMAGE ) ) );

		$this->assertSame( 0.9, $fast['speed'] );
		$this->assertSame( 0.4, $none['speed'] );
	}
}
