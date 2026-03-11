// Copyright (c) 2024-present AI-Labs

// @ ts-nocheck
import { EditorEvents } from "@tiptap/core";

import { t } from "i18next";

import { UAIEditorEventListener, UAIEditorOptions, InnerEditor } from "../../../../core/UAIEditor.ts";
import { MenuButton, MenuButtonOptions } from "../../MenuButton.ts";
import OpenAI from "openai";
import icon from "../../../../assets/icons/formatNew.svg";

/**
 * 人工智能菜单：排版
 */
export class ToggleFormat extends HTMLElement implements UAIEditorEventListener {
    // 按钮选项
    menuButtonOptions: MenuButtonOptions = {
        menuType: "button",
        enable: true,
        icon: icon,
        hideText: false,
        text: "AI 排版",
        tooltip: "AI 排版",
    }

    // 功能按钮
    menuButton: MenuButton;

    constructor(options: MenuButtonOptions) {
        super();

        // 初始化功能按钮选项
        this.menuButtonOptions = { ...this.menuButtonOptions, ...options };

        // 创建功能按钮
        this.menuButton = new MenuButton(this.menuButtonOptions);
    }

    /**
     * 定义创建方法
     * @param event 
     * @param options 
     */
    onCreate(event: EditorEvents["create"], options: UAIEditorOptions) {
        this.menuButton.onCreate(event, options);
        this.appendChild(this.menuButton);

        // 定义按钮点击事件，打开人工智能排版窗口
        this.addEventListener("click", () => {
            if (this.menuButtonOptions.enable) {
                // 排版功能的逻辑
                console.log(event.editor.getHTML());
                console.log(event.editor.getText());
                console.log(event.editor.getJSON());
                // console.log(options);
                const modelConfig = options?.ai?.format?.models?.default || {baseUrl: "https://api.openai.com/v1", model: "o1"};
                const client = new OpenAI({
                    baseURL: modelConfig.baseUrl,
                    apiKey: null,
                    dangerouslyAllowBrowser: true,
                });   
                var content = `
用户将提供给你一段文本内容，请你分析文本内容，对文本内容进行划分，以 JSON 的形式输出，输出的 JSON 需遵守以下的格式：
[
    {
        "type": "heading",
        "content": "标题内容"
    },
    {
        "type": "paragraph",
        "content": "段落内容"
    }
]${event.editor.getText()}`
                console.log(content);
                client.chat.completions.create({
                    model: modelConfig.model,
                    // stream: stream,
                    // max_tokens: this.modelConfig.max_tokens,
                    // temperature: this.modelConfig.temperature,
                    // top_p: this.modelConfig.top_p,
                    // frequency_penalty: this.modelConfig.frequency_penalty,
                    messages: [
                        {
                            "role": "user",
                            "content": content
                        }
                    ],
                }).then(async response => {
                    function removeThink(text:string) {
                        return text.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
                    }
                    console.log(response);
                    const clean = removeThink(response.choices[0].message.content || "");
                    var res = JSON.parse(clean);
                    
                    console.log(clean);
                    
                    // 处理解析后的数据，将标题居中加粗，段落正常格式
                    let formattedContent = '';
                    res.forEach((item: any) => {
                        if (item.type === 'heading') {
                            // 标题：居中加粗
                            formattedContent += `<h2 style="text-align: center; font-weight: bold;">${item.content}</h2>`;
                        } else if (item.type === 'paragraph') {
                            // 段落：正常格式
                            formattedContent += `<p>${item.content}</p>`;
                        }
                    });
                    
                    // 将格式化后的内容添加到文档中
                    event.editor.commands.insertContent(formattedContent);
                })
            }
        })
    }

    /**
     * 定义Transaction监听方法
     * @param event 
     * @param options 
     */
    onTransaction(event: EditorEvents["transaction"], options: UAIEditorOptions) {
        this.menuButton.onTransaction(event, options);
    }

    onEditableChange(editable: boolean) {
        this.menuButtonOptions.enable = editable;
        this.menuButton.onEditableChange(editable);
    }
}
