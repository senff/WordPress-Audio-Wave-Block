<?php

/*
Plugin Name: Audio Wave Block
Plugin URI: https://wordpress.org/plugins/audio-wave-block
Description:  A block for the Block editor to use for audio playback with waveform visualization.
Author: Senff
Author URI: http://www.senff.com
Version: 1.0
Requires at least: 6.0
Requires PHP: 7.4
License: GPLv3
License URI: https://www.gnu.org/licenses/gpl-3.0.html
Text Domain: audio-wave-block
*/

if ( ! defined( 'ABSPATH' ) ) exit;

/**
 * This plugin includes WaveSurfer.js (v7.12.6) for audio waveform rendering.
 * License: BSD 3-Clause
 * Copyright © 2012–2024 katspaugh and contributors
 * Source: https://github.com/katspaugh/wavesurfer.js
 */

class Audio_Wave_Block {

    public static function init() {
        add_action( 'init',              [ __CLASS__, 'register' ] );
        add_action( 'wp_enqueue_scripts', [ __CLASS__, 'enqueue_frontend' ] );
    }

    public static function register() {
        wp_register_style(
            'audio-wave-block',
            plugin_dir_url( __FILE__ ) . 'css/audio-wave-block.css',
            [],
            self::asset_version( 'css/audio-wave-block.css' )
        );

        wp_register_script(
            'wavesurfer-lib',
            plugin_dir_url( __FILE__ ) . 'js/lib/wavesurfer.min.js',
            [],
            '7.12.6',
            true
        );

        wp_register_script(
            'audio-wave-block-editor',
            plugin_dir_url( __FILE__ ) . 'js/editor.js',
            [ 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wavesurfer-lib' ],
            self::asset_version( 'js/editor.js' ),
            true
        );

        register_block_type( 'audio-wave-block/audiowave', [
            'editor_script' => 'audio-wave-block-editor',
            'style'         => 'audio-wave-block',
            'attributes'    => [
                'audioUrl'        => [ 'type' => 'string', 'default' => '',        'sanitize_callback' => 'esc_url_raw'        ],
                'buttonBgColor'   => [ 'type' => 'string', 'default' => '#fcb900', 'sanitize_callback' => 'sanitize_hex_color' ],
                'buttonColor'     => [ 'type' => 'string', 'default' => '#000000', 'sanitize_callback' => 'sanitize_hex_color' ],
                'waveformBgColor' => [ 'type' => 'string', 'default' => '#ffefb3', 'sanitize_callback' => 'sanitize_hex_color' ],
                'waveColor'       => [ 'type' => 'string', 'default' => '#000000', 'sanitize_callback' => 'sanitize_hex_color' ],
                'progressColor'   => [ 'type' => 'string', 'default' => '#abb8c3', 'sanitize_callback' => 'sanitize_hex_color' ],
            ],
        ] );
    }

    public static function enqueue_frontend() {
        if ( ! has_block( 'audio-wave-block/audiowave' ) ) return;

        wp_enqueue_style(
            'audio-wave-block-frontend',
            plugin_dir_url( __FILE__ ) . 'css/frontend.css',
            [],
            self::asset_version( 'css/frontend.css' )
        );
        wp_enqueue_script( 'wavesurfer-lib' );
        wp_enqueue_script(
            'wavesurfer',
            plugin_dir_url( __FILE__ ) . 'js/wavesurfer.js',
            [ 'wavesurfer-lib' ],
            self::asset_version( 'js/wavesurfer.js' ),
            true
        );
    }

    private static function asset_version( $relative_path ) {
        $file = plugin_dir_path( __FILE__ ) . $relative_path;
        return file_exists( $file ) ? filemtime( $file ) : '1.0.0';
    }
}

Audio_Wave_Block::init();
