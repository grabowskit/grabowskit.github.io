---
title: "Don't let your AI manage your Memories"
tags: [ai, memory, agents, lessons]
description: "Letting AI manage my memory made it worse. After a year building memory tools, here's why I curate my own context now."
---

Last week I sat down and reviewed my AI memory: my CLAUDE.md and auto-memory files in Claude Code, GEMINI.md in Gemini, and my memory settings in Copilot. About a third of the entries needed to be deleted or edited.

Some of it was just old. There was a command line script for searching code that I had moved on from months ago. There were directory locations that didn't exist anymore, because I switched laptops. Best of all, it had mixed up my preferences with my daughter's, because a few months ago I helped her search for cars.

No wonder I was constantly re-routing and correcting the AI. I'd been feeding it a memory where a third of the entries needed fixing, in every session.

It's not that I ignore my memory. I had turned on automated memory across my AI tools so the models could create and edit those files for me. I've always reviewed them, just not enough recently. And because I use several AI tools, there isn't one memory to review. There are several, in different places and formats, and keeping all of them clean is one more thing I have to remember to track.

That's the part I didn't expect. I spent the past year trying to make AI memory just work, both in my own tools and in the products I worked on. I didn't expect to end up ready to wave the white flag on letting any AI manage my memories.

## Memory was going to fix cold starts

At the start of 2026, every new AI session began cold. I had to re-explain who I was, what I was working on, where files go, and which conventions I cared about. Wasted time and wasted tokens. "Cold start" was the argument for memory at the beginning of the year, and I bought into it. I believed memory was an important part of the context layer. It would combine what I know with the question I'm asking, so the AI gets things right more often and every session starts with a foundation of knowledge.

So I went all in. At the beginning of the year I wrote tools to share memories between my different AI accounts and tools, and to share them with other people. If I teach the agent how a repo works, why should the next app I use have to learn it again? I built a memory layer into my side projects like Codepathfinder. Then I spent the rest of the year on and off focused on understanding and improving memory in the AI products I worked on.

## Evals looked good, but didn't tell the whole story

I became the Product Manager for Copilot Memory at GitHub in July. The team I worked with was responsible for creating and enhancing Copilot Memory, and [early testing with the small team building it looked good](https://blog.github.com/ai-and-ml/github-copilot/building-an-agentic-memory-system-for-github-copilot/#evaluation). Testing showed gains, and the people testing it got very positive results.

That makes sense given how memory gets used early on. When people first start adding facts to memory, they're paying attention. They're monitoring it, managing it, bringing things up on purpose. In that phase, memory works.

Looking back, the people testing a memory feature early are the people who understand memory. They look at what got saved, delete the junk, and keep it clean. They were testing curated memory without realizing it.

## User experience showed something different

Once memory reached a broader group, the results came back flat and often worse than no memory at all.

Over time, people keep using memory and forget about the memories they created and how they're being used. Those memories start to pollute their work, and they aren't always aware of where memory is getting in the way. It might still help with a preference here and there. But a polluted memory that keeps getting pulled back in, or ranked higher than it should be, can work against the task they're trying to get done. The [STALE benchmark](https://arxiv.org/abs/2605.06527) (May 2026) shows why. It built 400 scenarios where a later fact invalidates an earlier memory. The best model scored 55.2%. Models accepted outdated assumptions baked into the user's question, and missed that one change should update related memories. That's my old laptop's directory paths.

No person chose most of those memories. Researchers at Ruhr University Bochum looked at 2,050 real ChatGPT memories from 80 users and found that [96% were created by ChatGPT on its own](https://informatik.rub.de/aisoc/assets/papers/ChatGPT_Memories_WWW_26_CR.pdf). Only 4% came from a user asking it to remember something. Most of what sits in memory is stuff nobody chose to put there, like my daughter's car search.

We tried the obvious fixes: rewriting the prompts that decide what gets saved, changing where memories get injected into the session, and looking for any group of users where it clearly helped. Even after we changed what gets remembered, the model still made mistakes. The best we found was a small gain on preferences, getting things done the way a person likes, with no measurable lift on whether the task got done. And we couldn't tell whether users were curating their own memories, or leaving it to the AI to curate for them.

And it wasn't just our users. Once I noticed they weren't seeing progress, I looked at my own use in Claude Code and Google Antigravity. Anecdotally, I wasn't seeing it either. The research backs that up. [VibeMemBench](https://arxiv.org/abs/2609.23570) (Sep 2026) tested four existing memory systems on 111 real coding tasks. Handing the agent a short, verified record of what worked raised success for 4 of 5 models. But when the memory systems had to build and retrieve that knowledge themselves, 11 of 12 combinations did no better than memory turned off.

## Letting the model clean up made it worse

I thought better prompts, better models, and background consolidation features like Dreaming in Copilot were going to help me curate better memory files. I think the problem has gotten worse.

Letting the model clean up its own memory sounds right: merge duplicates, generalize patterns, drop what looks stale. In practice it can spread the bad memories instead. Change where one project saves its files, and a cleanup pass can turn that into a rule that sends the next project's files to the wrong place. A better model writes a more confident, more general version of the same wrong fact. It can explain why it saved a memory. It can't know whether I wanted it saved, or that the car search was for my daughter. Claude's version of [Dreams](https://platform.claude.com/docs/en/managed-agents/dreams) gets closer: it writes a new, reorganized memory store that a person can review and discard, and leaves the original alone.

A team at UIUC and Tsinghua tested what happens when an LLM keeps rewriting its own memory, across seven memory frameworks and five models. Memory helped at first, then got worse, [sometimes worse than no memory at all](https://arxiv.org/abs/2605.12978). In one test, GPT-5.4 failed about half of the puzzles it had already solved without memory. The damage came from the rewrite step itself. In one setup, agents that kept their raw notes did about twice as well as agents forced to consolidate them.

## The heaviest AI developers told me they skipped memory

I asked several of the very AI-pilled engineers I work closely with how they handle memory. Every one of them told me the same thing: they turn automated memory off in the AI tools they use, and they've built their own way of curating the context they give the agent.

These are the people who get the most out of AI. They turned it off because they care enough about context to decide what goes in.

When ChatGPT started folding past chats into every conversation, Simon Willison called himself a "context purist" and wrote that the memory feature ["removes that control completely."](https://simonwillison.net/2025/May/21/chatgpt-new-memory/) In his example, he asked for a dog in a pelican costume and got back an image with a Half Moon Bay sign he never asked for, pulled from what ChatGPT remembered about where he lives. Mike Taylor at Every [turned ChatGPT's memory off](https://every.to/also-true-for-humans/why-i-turned-off-chatgpt-s-memory) for the same reason: "I want unbiased results from ChatGPT, based on context that I carefully curated."

## From memory to knowledge

Automated Memory is a crutch. It feels like I'm doing something useful, adding context about how I like to work and what I like to do. It works at first, then over time it degrades the experience. I still want the agent to know the things only I know, but I no longer think a system can collect those for me in the background and keep them true. What matters is who decides what's true, and how often they check.

The cold-start problem I cared about in January has mostly been solved another way. With projects, skills, and the AGENTS.md standard developing, sessions don't start from zero anymore. AGENTS.md files on GitHub grew [about 70-fold](https://homes.cs.washington.edu/~reshabh/posts/exponential-rise-of-agent-instruction-files.html) between August 2025 and November 2026, from about 20,000 to 1.4 million. In October, Anthropic [donated Agent Skills to the Linux Foundation's Agentic AI Foundation](https://claude.com/changelog/agent-skills-agentic-ai-foundation) as an open standard, so a skill I write isn't tied to one tool. Delivering those facts up front also beats hoping an agent remembers to look them up. In ["Delivery, Not Storage"](https://huggingface.co/papers/2607.20972) (Jul 2026), an agent given a pre-loaded memory store made 0 memory calls in 114 turns.

Those files only help if a person curates them. ETH Zurich's ["Evaluating AGENTS.md"](https://arxiv.org/abs/2602.11988) (Feb 2026) compared context files that developers wrote themselves against ones generated by each tool's `/init` command. The developer-written files beat the generated ones by about 7%, a statistically significant gap. Almost every generated file was an overview of the codebase, which the agent could already read for itself, and context files raised inference cost by more than 20%. The authors advise skipping LLM-generated context files for now.

Owning my context instead of handing it to a model gives me three things back. I control token costs, because only what I choose gets loaded into a session. I can be exact about the language, instead of living with however the model paraphrased me. And it travels with me across AI tools instead of living separately inside each one.

So I've started calling it knowledge instead of memory, because the word changes how I treat it:

- **I decide what goes in, and I put it in the project's AGENTS.md.** The agent can propose something to remember, and I approve it. I'd rather be careful about what goes in than spend time correcting what's already there, so when I learn something the agent should know, I add it to that project's AGENTS.md, the shared format many coding agents read.
- **I keep it small and specific.** Preferences and the non-obvious things only I know. Not a profile of me, and definitely not my daughter's car search.
- **I scope it to the project.** A rule from one project shouldn't leak into another, or into another person's life.

I've heard about several ways of building your own context files and curating them for the job at hand. That's something I want to build my own workflow around, and once I have a system that works for me, I'll share it.

I still like keeping my preferences around for my agents. Just don't hand the responsibility for maintaining them over to the model. It isn't smart enough yet, and you will end up paying for it in every session.

---

**Next in the series:** what I learned about code search, and how the models outgrew it. Then a retrospective on how I use AI differently than I did in January.
