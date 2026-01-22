/**
 * Retrieves the translation of text.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-i18n/
 */
import { __ } from '@wordpress/i18n';

/**
 * React hook that is used to mark the block wrapper element.
 * It provides all the necessary props like the class name.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-block-editor/#useblockprops
 */
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';

/**
 * WordPress components
 */
import { PanelBody, TextControl } from '@wordpress/components';

/**
 * Lets webpack process CSS, SASS or SCSS files referenced in JavaScript files.
 * Those files can contain any CSS code that gets applied to the editor.
 *
 * @see https://www.npmjs.com/package/@wordpress/scripts#using-css
 */
import './editor.scss';

/**
 * The edit function describes the structure of your block in the context of the
 * editor. This represents what the editor will render when the block is used.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/block-api/block-edit-save/#edit
 *
 * @return {Element} Element to render.
 */
export default function Edit( { attributes, setAttributes } ) {
	const { title } = attributes;
	const blockProps = useBlockProps();

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Settings', 'carmo-h123-vertical-menu' ) }>
					<TextControl
						label={ __( 'Menu Title', 'carmo-h123-vertical-menu' ) }
						value={ title }
						onChange={ ( value ) => setAttributes( { title: value } ) }
						help={ __( 'The heading text displayed at the top of the table of contents', 'carmo-h123-vertical-menu' ) }
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				<nav className="vertical-toc-menu">
					<h2 className="vertical-toc-title">{ title }</h2>
					<ul className="vertical-toc-list">
						<li className="vertical-toc-item">
							<a href="#" className="vertical-toc-link">
								{ __( 'Introduction', 'carmo-h123-vertical-menu' ) }
							</a>
							<ul className="vertical-toc-sublist">
								<li className="vertical-toc-item">
									<a href="#" className="vertical-toc-link">
										{ __( 'Getting Started', 'carmo-h123-vertical-menu' ) }
									</a>
								</li>
								<li className="vertical-toc-item">
									<a href="#" className="vertical-toc-link">
										{ __( 'Prerequisites', 'carmo-h123-vertical-menu' ) }
									</a>
								</li>
							</ul>
						</li>
						<li className="vertical-toc-item">
							<a href="#" className="vertical-toc-link">
								{ __( 'Main Content', 'carmo-h123-vertical-menu' ) }
							</a>
						</li>
						<li className="vertical-toc-item">
							<a href="#" className="vertical-toc-link">
								{ __( 'Conclusion', 'carmo-h123-vertical-menu' ) }
							</a>
						</li>
					</ul>
					<p className="vertical-toc-notice">
						{ __( 'Menu items will be generated from H2 and H3 headings on the page', 'carmo-h123-vertical-menu' ) }
					</p>
				</nav>
			</div>
		</>
	);
}