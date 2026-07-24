```yaml
---
title: Prompt Engineering
tags:
  - concept/prompt-engineering
  - tech/llms
  - ai/workflows
date: 2026-07-24
type: concept-note
status: evergreen
---
```

# Prompt Engineering

> [!abstract] TL;DR
> [[Prompt Engineering]] is the art and science of writing effective instructions to guide nondeterministic Large Language Models (LLMs) toward consistent, accurate, and structured outputs. By mastering underlying mechanics like temperature and tokenization, and leveraging techniques like Chain-of-Thought and Few-Shot prompting, users can drastically improve AI performance and reliability.

## Key Insights

- **LLMs are Nondeterministic:** They predict tokens based on probability rather than fixed rules.
- **Control the Chaos:** Lower **Temperature** (e.g., 0) ensures predictable, deterministic outputs (crucial for coding and data extraction). **Top P** limits the pool of potential tokens considered.
- **Context is Finite:** The **[[Context Window]]** operates with a "first-in, first-out" memory limit. LLMs suffer from the **"lost in the middle"** problem due to primacy and recency bias.
- **Evolution of Prompting:** Start with **[[Zero-Shot Prompting]]** for simple tasks, advance to **[[One-Shot Prompting]]** to establish patterns, and use **[[Few-Shot Prompting]]** (4–8 examples) for complex logic and edge cases.
- **Reasoning via Output:** **[[Chain-of-Thought]]** ("let's think step-by-step") significantly boosts accuracy by forcing the model to generate intermediate reasoning tokens.
- **Structure over Chaos:** Use **Delimiters** (like XML tags) to organize complex prompts, and demand **Structured Output** (like JSON) to ensure predictable downstream integration.

---

## Summary & Analysis

### LLM Core Mechanics

Understanding how an [[LLM]] processes data is critical for writing effective prompts.

- **Nondeterminism & Probability:** Models don't calculate; they predict. Entering the same prompt yields different answers because they guess the next most likely token.
- **Tokens vs. Words:** **[[Tokens]]** are how LLMs process language. One token is roughly **0.75 words** (though for code, it's roughly 1.3 tokens per word due to less efficient tokenization).
- **Temperature & Top P:**
  - **Temperature** controls randomness. `0` makes the model strictly deterministic (best for facts/code); `2` results in chaotic, unusable gibberish.
  - **Top P** restricts the _pool_ of available tokens to a specific cumulative probability cutoff (e.g., Top P 0.5 considers only the top 50% likely tokens).

- **The Context Window:** Context accumulates silently. When the limit is reached, oldest messages drop off. Because LLMs operate on neural networks, they exhibit **Primacy Bias** (remembering the beginning) and **Recency Bias** (remembering the end).

> [!warning] The "Lost in the Middle" Problem
> Critical instructions placed in the middle of a long prompt or chat history are highly likely to be ignored. Always place vital context at the very beginning or the very end of your prompt.

### Core Prompting Strategies

The depth and structure of your request dictate the quality of the model's response.

- **Standard & [[Zero-Shot Prompting]]:** The foundational direct request. It relies entirely on pre-training knowledge. It works best when tasks are broken down into their smallest, most specific components.
- **[[One-Shot Prompting]]:** Providing _exactly one_ generalized example. It primes the model for a desired format and style. **Avoid edge cases** here, as the model will adopt the complex edge case as the baseline pattern.
- **[[Few-Shot Prompting]]:** Providing multiple (ideally 4–8) diverse examples. Essential for standardizing formats, domain-specific tasks, and complex logic.

> [!tip] Prompting for Code
> Ask the AI for an _implementation plan_ first. This allows you to pare down unnecessary features or correct logical flaws before the model writes hundreds of lines of code.

### Advanced Formatting and Control

When standard prompting fails or outputs need to plug into automated pipelines, advanced controls are required.

- **[[Chain-of-Thought]] (CoT):** Adding "let's think step-by-step." Because LLMs can only reason _while_ generating output, forcing them to output their intermediate steps drastically improves logic and arithmetic accuracy.
- **[[Structured Output]]:** Explicitly mandating a data format (like JSON or specific schemas). This is critical for connecting LLMs to codebases, as format deviations can be caught as errors in typed languages.
- **Delimiters and XML:** Using markdown, commas, or `<xml_tags>` creates a visual hierarchy. Semantic tags (e.g., `<user_schema>`, `<constraints>`) help the model parse distinct instructions efficiently.
- **Emotional Stimuli:** Injecting phrases like _"this is important to my career"_ forces the model's attention mechanism to weigh the prompt's tokens more heavily, marginally improving output quality.
- **Personas:** Useful for setting a baseline tone, but over-engineering a persona makes the model too rigid and restricts its capabilities.

---

## Action Items

- [ ] Establish a **[[Prompt Library]]** to version, track, and benchmark successful vs. failed prompts across different models.
- [ ] Refactor existing complex prompts to utilize **XML delimiters** for clear separation of `<instructions>`, `<context>`, and `<examples>`.
- [ ] Audit multi-turn chat workflows; implement a rule to summarize and start a _new_ chat whenever the "lost in the middle" degradation appears or a bug loop occurs.

---

> [!quote] Key Quotes
> _"Tokens are to LLMs what words are to humans - they are how LLMs understand and process language."_
> _"LLMs are not calculators - they are pattern predictors and token predictors... They struggle with complex arithmetic because they can only reason while generating output, not beforehand like humans do."_

---

Original notes:

Prompt engineering is the process of writing effective instructions for a model such that it consistently generates content that meets your requirements. Because the content generated from a model is nondeterministic, prompting to get your desired output is a mix of art and science. However, you can apply techniques and best practices to get good results consistently.

LLMs are nondeterministic, meaning if you enter the same prompt multiple times, you will likely get different answers each time. This is because they predict tokens based on probability, not fixed rules. LLMs are trained on data collected up to a certain cutoff date. While many LLMs now have multi-modality features like internet searching that allow them to find information after their cutoff date, information before the cutoff date tends to be more reliable. This is because post-cutoff information may only exist in limited sources, making the LLM's responses potentially less accurate for very recent events or new technologies.

When temperature is set to 0, the LLM becomes essentially deterministic and will always pick the next most likely token. It provides the most predictable and consistent output. Lower temperature settings are better for factual tasks, code generation, and data extraction. This is particularly important for applications in healthcare or banking where you want the LLM to behave very specifically and avoid making assumptions or guessing low-percentage tokens. At temperature 2, the output becomes completely illegible and chaotic. It won't even be broken English—it will just be randomness. This setting is never practically used because the output is unusable.

Tokens are roughly 0.75 words, but not always. This ratio doesn't hold true for code or punctuation. For code content, this calculation is multiplied by 1.3 to account for the fact that code tends to tokenize less efficiently than regular text. Tokens are to LLMs what words are to humans - they are how LLMs understand and process language. Words are broken down into token IDs that the LLM ingests to understand input.

Top P is a cumulative probability cutoff that limits which tokens the LLM can consider based on their likelihood. Unlike temperature which controls how often the most likely token is picked, Top P restricts the pool of available tokens. For example, setting Top P to 0.5 means only tokens within the top 50% most likely options are considered.

LLMs maintain conversation history through their context window by sending cumulative tokens (input and output history) with every chat message. For example, when asking a follow-up question, all previous messages and responses are sent along with the new message in the background, even though users don't see this happening. When the token limit is reached, the oldest context drops off silently without notification. This means the earliest parts of the conversation will be forgotten first, which can cause the model to lose important initial instructions or context that was provided at the beginning of the conversation.

Adding entire codebases or large folders fills up the context window with unnecessary information, similar to trying to look at every file in a codebase at once, which is overwhelming. This can lead to poor results because the model has too much context to process. Instead, you should add only the minimal amount of context needed, such as specific relevant files like a test file and related frontend file, to get good outputs.

A standard prompt is a direct question or instruction to an AI. It is the simplest form of prompting where you ask the AI what you want to know. It serves as the foundation that all other prompting techniques build upon. The quality of the question directly relates to the quality of the answer. Similar to asking humans for help, providing context and specific details will result in much better responses than vague or unclear questions.

When using AI language models, you should ask full questions in complete sentences, similar to how you would ask a neighbor. This differs from search engines like Google where people typically use summarized keywords like 'best tacos New York City' rather than complete sentences.

You can improve consistency by including instructions in your prompts that ask the AI to seek clarification when needed. For example, adding 'If you have any other questions for me, make sure you ask those first before you start to implement this feature' or 'If you don't understand what I'm saying, make sure that you come and check with me first' can significantly improve the quality of responses.

Standard prompts often produce code with extra features not requested (like export buttons or search bars), may contain bugs (like non-functional save buttons), and don't provide enough specificity to get exactly what you need. They require more iterative refinement to achieve the desired result.

Zero-shot prompting is a direct task request without any examples, where the model relies entirely on its pre-training knowledge. While all zero-shot prompts are standard prompts, not all standard prompts are truly zero-shot. Zero-shot prompts are typically more verbose and specific, breaking down exactly what is needed step-by-step, whereas standard prompts are more basic, often just one question or one line with a very indirect ask of a task.

It's recommended to start a new chat when: 1) the chat becomes really long (even if it's good, summarize it first and move to a new one), 2) when things have gone significantly wrong or "wonky", 3) when stuck in a bug loop where the model keeps claiming to fix issues but the bug persists. Before starting over, you can ask the model to summarize the conversation, tone, and provide examples to carry context into the new chat.

The quality of zero-shot prompt outputs varies based on task complexity and specificity. The more complex the task, the harder it will be for the model to give a good response. However, the more specific you can be with your zero-shot prompt, the better the output will be. Breaking down tasks to be as specific and as small as possible leads to better results. Zero-shot prompts work really well for simple, common tasks. They are also good when you don't need a very specific format coming out of the prompt - for instance, when it doesn't matter if the response is a sentence, paragraph, or chunk of code. They're ideal for tasks where the model's pre-training knowledge (trained on terabytes of data and billions of parameters) is sufficient to understand the request.

Developers should try multiple models and multiple providers rather than sticking with only familiar tools. It's important to evaluate different options based on actual needs, as different providers offer models with varying capabilities and pricing. This includes giving fair consideration to models from different providers, even if there was initial skepticism about them. Different models vary in several ways: some are faster while others are slower, some are better at making things look good at first pass, while others excel at handling complex logic. Additionally, models differ significantly in cost, which can impact whether they're worth using for a particular application, especially when running operations thousands of times per day.

Several factors can necessitate switching models: the current model being deprecated, new models becoming available with better pricing, changes in accuracy requirements, or new models offering better performance characteristics. Cost changes can also be a factor, as newer versions of expensive models might become more affordable, or older models from different providers might offer sufficient capabilities at lower costs.

One-shot prompting is providing exactly one example with your request to an LLM, whereas zero-shot prompting provides zero examples. In one-shot prompting, the model learns the pattern, format, and style from the single example provided, which helps prime and train the model for the desired output. A generalized case should be chosen as the example, not an edge case. The example should be the majority representative and not overly complex, because the model will generalize this as the pattern for all future outputs. Including edge cases or overly complex examples may cause the model to treat those complexities as the standard pattern. One-shot prompting still isn't perfect for controlling outputs consistently. While it produces better and more relevant outputs by providing a pattern to follow, it may not always maintain consistent formatting or structure across different responses. Additional techniques need to be combined with one-shot prompting if precise output control is required, especially when passing answers from models to the next step in an application.

Asking for a plan first allows you to review and pare down the proposed implementation before any code is written. This gives you better control over code quality, lets you identify unnecessary features or complexity, and ensures you agree with the approach before implementation. It prevents the AI from adding unwanted features or frameworks and allows you to make adjustments to the plan before committing to code changes.

A well-structured one-shot prompt for feature implementation should include: 1) A user story describing the feature need, 2) Technical requirements with bullet points, 3) Code structure with examples showing how to implement it, and 4) UX considerations for the user interface. This format provides a comprehensive example that guides the AI to respond in the same structured manner. AI assistants are capable at crafting prompts for themselves. You can ask them to help break down complex tasks into smaller tasks and then help create the prompt. You can specify a particular prompting technique you want to use (like one-shot prompting) and ask for help creating a good example. You can also ask the AI to help parse down or make your prompts more efficient.

Few-shot prompting involves providing two or more examples in a prompt. It should be used when dealing with complex logic, multiple formats to consider, and various edge cases. The examples help establish patterns and allow the model to learn nuances and variations from diverse inputs and outputs. The ideal number is typically four to eight examples. Diminishing returns are seen after ten examples, and some models actually degrade in performance with too many shots. The most important factors are that examples should be diverse and high-quality rather than simply numerous. Best practices include: ensuring diversity in examples, including edge cases and failure cases, keeping examples concise but complete without sacrificing quality, and testing different numbers of examples across multiple chats to determine optimal performance for the specific use case and model. Few-shot prompting is most suitable for: complex patterns with multiple variations, classification tasks with many categories, standardizing formats with diverse inputs, and domain-specific tasks that require specialized context (such as working in a large codebase with domain-specific knowledge).

Each example prompt should include: 1) A clear feature description, 2) Specific technical requirements, 3) Implementation details, and 4) Expected deliverables with a data structure and integration notes. Creating a prompt first allows you to review and fine-tune the specifications, logic, and requirements before any code is actually implemented. This gives you the opportunity to catch problems with structure or logic, or to add or remove important details before moving to the implementation phase. Few-shot prompting requires significant human engineering effort because the prompts become very long and difficult to create. Providing multiple shots (especially 8 or more examples) takes considerable time and effort to not only write out but to get right. You should explicitly instruct the model to keep the implementation simple and within scope by adding instructions like "Keep it as simple as possible to create a working [feature] with only the features mentioned in your task" or "implement this feature with no additional features."

When having an LLM provide few-shot examples, you should review them carefully with a fine-tooth comb to ensure they look correct, verify the schema is appropriate if generating code, and check other relevant considerations before using them in your prompts. You should consider starting a new chat session when the performance of the model begins to degrade. This degradation indicates that either something is lost from context or something is confusing the model within the current context window. For typical day-to-day use with models having over 100,000 tokens in their context window, this is rarely an issue. 

The continue pattern is used when an LLM response gets cut off mid-output. In Claude, ChatGPT, and Copilot, you can either click a 'continue' button if available or simply type the word 'continue' and press send, and the model will resume outputting the rest of its response from where it stopped.

Context Placement: The beginning of the prompt is best for information retention, followed by the end, with the middle being worst. Models struggle with the middle of long contexts, so critical information should go first and supporting details should go last. Primacy bias is the tendency to remember information better at the beginning of context, while recency bias is the tendency to remember information at the end. LLMs exhibit both of these biases, similar to human psychology, because they operate using neural networks. The "lost in the middle" problem can start to appear at just a couple thousand tokens. This threshold can be reached quickly when considering system messages, user inputs, and other attached context. When chat performance degrades, such as when bugs keep reappearing or the model provides increasingly poor responses, it's recommended to start a new chat. This helps avoid the "lost in the middle" effect. Additionally, if important information was mentioned earlier, it should be brought up again as the chat grows to prevent it from getting lost in the middle of the context.

[https://platform.openai.com/tokenizer](https://platform.openai.com/tokenizer)

Structured output ensures consistent formats every time, which is critical when connecting an LLM to other parts of an application. Without structured output, you might receive a paragraph, sentence, array, or JSON object inconsistently, making it impossible to reliably process the data in subsequent application steps. It allows you to know exactly what format to expect and how to handle it. You can use examples, templates, or schemas to enforce format. This involves explicitly telling the model the exact format you want, such as specifying field names and structures, and can include instructions like "return only the JSON, no explanation" to ensure you receive only the requested format without additional commentary. Since LLMs don't fail like traditional code (they hallucinate or send wrong output instead of error codes), structured output provides a way to detect failures. By expecting an exact format, especially in typed languages like TypeScript, you can detect when something went wrong if the output doesn't match the expected structure, enabling better error handling in AI applications.

Chain-of-thought prompting is asking the model to show its reasoning step-by-step. It breaks complex problems into intermediate steps, similar to how humans think through problems by breaking them down into smaller pieces. In the study "Large Language Models are Zero-Shot Reasoners," accuracy improved dramatically from 17.7% with a standard zero-shot prompt to 78.7% when "let's think step-by-step" was added to the prompt. LLMs are not calculators - they are pattern predictors and token predictors. When asked "what is 2 + 2," the model predicts the next most likely token (4) rather than performing a calculation. They struggle with complex arithmetic because they can only reason while generating output, not beforehand like humans do. On smaller models, zero-shot and zero-shot chain-of-thought have about the same accuracy. As models get larger, both improve, but zero-shot chain-of-thought accuracy increases exponentially and far more substantially than standard zero-shot prompting, suggesting it will become even more effective as models continue to grow.

Zero-shot chain-of-thought simply adds phrases like "let's think step-by-step" to the prompt without examples. Few-shot chain-of-thought includes carefully crafted, task-specific examples with reasoning steps. While few-shot chain-of-thought does perform better, zero-shot chain-of-thought still provides enormous accuracy gains without requiring the time and effort to create quality examples.

A Prompt Library allows you to: 1) Version and track your prompts over time, 2) Test prompts on different models and compare their effectiveness, and 3) Keep detailed notes and documentation on prompting techniques as new models are released. You should track: which model was used, when it was used, why it was used, how it was used, the number of shots used in few-shot prompting, potential token usage, and both successful and unsuccessful prompting attempts to maintain unbiased data. By maintaining historical data on how different prompting techniques performed across models, you can analyze which techniques (such as chain-of-thought reasoning versus one-shot prompting) work best with the new model and adjust your prompting strategy accordingly before migration. Tracking both best and worst prompts provides unbiased data that helps identify patterns in model behavior. When new models are released, you can test both types of prompts to determine if techniques that previously failed now work better, or if successful techniques remain effective.

Emotional stimuli in prompt engineering refers to adding phrases like "this is important to my career" or "you'd better be sure" to prompts. These emotional phrases are intended to influence how the model processes and responds to the main request. Even when being somewhat aggressive with the model, the research showed increased attention being paid to important tokens in the prompt, which theoretically should lead to better results. Emotional prompts cause the model to pay more attention to the important tokens in the main prompt. Since large language models are pattern predictors that rely on attention mechanisms, paying more attention to relevant tokens should lead to more accurate predictions and better results.

Delimiters are boundaries used to separate sections of text in prompts. Examples include commas, periods, triple quotes, dashes, XML tags, and markdown formatting. They work similarly to how they're used in code (like separating array items with commas) and help structure prompts for better LLM comprehension. LLMs are trained on large amounts of internet data that heavily utilizes delimiters, including code (with curly braces, brackets, commas), documentation, and readme files (with markdown formatting). Some models like Anthropic's Claude are specifically trained on XML tags, making them exceptionally good at understanding this structure.

You should use delimiters and XML tags anytime you have a complex prompt. They help break down large chunks of information into easy-to-understand sections, provide visual hierarchy for both humans and LLMs, and make it easier to distinguish between different parts like input, output, and examples. Semantic naming makes prompts easier to understand for both the developer and the LLM. Instead of using generic names like 'X', use descriptive names like 'user_schema', 'requirements', 'constraints', or 'examples'. This clarity helps treat LLMs like junior engineers and leads to better output quality. Delimiters support nesting and attributes for complex data organization. For example, you can have a parent tag like <research_area> that contains nested tags like <topic> and <questions>. This creates clear hierarchies, such as distinguishing between example one, two, and three, making it obvious where each section starts and ends.

Adding too much to a persona can definitely make a model too rigid, so we do have to be careful with those super long persona comments that we see ofyou're a Python expert, but you only use classes and you only do this, and you love this, and you've studied this for 10 years. We want to make sure not to make the models too rigid by adding too much. So they're not adding, they're just kind of restricting you.

So we do have to keep this in mind again when we're prompting, what are we looking for? What is actually important for us, and are we only asking for those specific things.
