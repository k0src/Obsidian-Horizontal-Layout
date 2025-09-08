import {
	Plugin,
	MarkdownPostProcessorContext,
	MarkdownRenderer,
	Component,
	Editor,
	MarkdownView,
} from "obsidian";

export default class HorizontalLayoutPlugin extends Plugin {
	async onload() {
		this.registerMarkdownCodeBlockProcessor(
			"layout",
			this.processLayoutBlock.bind(this)
		);

		this.addCommand({
			id: "wrap-in-layout-block",
			name: "Wrap selection in layout block",
			editorCallback: (editor: Editor, view: MarkdownView) => {
				this.wrapSelection(editor);
			},
		});
	}

	private wrapSelection(editor: Editor) {
		const selection = editor.getSelection();
		const wrappedText = `\`\`\`layout\n${selection}\n\`\`\``;
		editor.replaceSelection(wrappedText);
	}

	private async processLayoutBlock(
		source: string,
		el: HTMLElement,
		ctx: MarkdownPostProcessorContext
	) {
		const lines = source.split("\n");
		let content = source;
		let gapSizeClass = "layout-gap-small";

		const firstLine = lines[0]?.trim();
		if (firstLine && this.isGapSizeParameter(firstLine)) {
			gapSizeClass = firstLine;
			content = lines.slice(1).join("\n");
		}

		el.empty();

		const container = el.createEl("div", {
			cls: `layout-container ${gapSizeClass}`,
		});

		const columns = content.split(":::");

		for (const columnContent of columns) {
			if (columnContent.trim() === "") continue;

			const columnEl = container.createEl("div", {
				cls: "layout-column",
			});

			const component = new Component();

			try {
				await MarkdownRenderer.render(
					this.app,
					columnContent.trim(),
					columnEl,
					ctx.sourcePath,
					component
				);
				component.load();
			} catch (error) {
				columnEl.textContent = columnContent;
			}
		}
	}

	private isGapSizeParameter(line: string): boolean {
		if (line === "layout-gap-none") return true;
		if (line === "layout-gap-small") return true;
		if (line === "layout-gap-medium") return true;
		if (line === "layout-gap-large") return true;
		return false;
	}
}
