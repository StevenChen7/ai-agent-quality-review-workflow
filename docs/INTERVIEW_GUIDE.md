# Interview Guide

## Pitch

I built a human-in-the-loop AI agent review workflow. It evaluates an agent response against customer context, expected facts, and escalation policy, then produces a quality score, risk labels, an escalation recommendation, and an engineering feedback row.

## Why It Matters

AI agents can sound confident while missing facts, failing to escalate, or making unsupported claims. In production, teams need a repeatable way to review these issues and route them back to engineering or product.

## What I Built

- A browser-based QA tool
- A deterministic scoring engine
- Risk labels for missing facts, unsupported claims, tone risk, low specificity, and escalation failure
- A structured issue row for operational tracking

## How I Would Upgrade It

- Add LLM semantic evaluation with structured JSON output
- Add reviewer calibration and rubric versioning
- Add a database of past reviews
- Add a LangGraph workflow with review, escalation, and engineering-feedback nodes
- Integrate with Linear/Jira/Notion

## Role Connection

This project connects directly to AI Operations and AI Agent monitoring roles because it shows how to review AI behavior, identify failure modes, and convert operational observations into product feedback.
