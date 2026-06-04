#!/usr/bin/env node
/**
 * Vibeship IdeaRater - Analyze CLI
 *
 * Runs idea analysis from the command line, outputting scores and
 * recommendations. Useful for batch processing or CI integration.
 *
 * Usage: node scripts/analyze.js [options] <idea>
 *
 * Options:
 *   --output-dir, -o DIR  Directory to write results (default: ./analysis-output)
 *   --verbose, -v         Show detailed analysis steps
 *   --json                Output results as JSON
 *   --no-color            Disable ANSI color output
 *   --help, -h            Show this help message
 *
 * Example:
 *   node scripts/analyze.js --json "A mobile app for tracking plant health"
 */

const fs = require('fs');
const path = require('path');

// Parse CLI arguments
const args = process.argv.slice(2);
const flags = {};
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--output-dir' || args[i] === '-o') {
    flags['output-dir'] = args[++i];
  } else if (args[i] === '--verbose' || args[i] === '-v') {
    flags.verbose = true;
  } else if (args[i] === '--json') {
    flags.json = true;
  } else if (args[i] === '--no-color') {
    flags.nocolor = true;
  } else if (args[i] === '--help' || args[i] === '-h') {
    console.log(`Vibeship IdeaRater - Analyze CLI

Usage: node scripts/analyze.js [options] <idea>

Options:
  --output-dir, -o DIR  Directory to write results (default: ./analysis-output)
  --verbose, -v         Show detailed analysis steps
  --json                Output results as JSON
  --no-color            Disable ANSI color output
  --help, -h            Show this help message

Examples:
  node scripts/analyze.js --json "A mobile app for tracking plant health"
  node scripts/analyze.js -o ./reports "AI-powered recipe generator"
`);
    process.exit(0);
  } else {
    positional.push(args[i]);
  }
}

const OUTPUT_DIR = flags['output-dir'] ? path.resolve(flags['output-dir']) : path.join(__dirname, '..', 'analysis-output');
const VERBOSE = flags.verbose;
const JSON_OUTPUT = flags.json;
const NO_COLOR = flags.nocolor;
const ROOT = path.resolve(__dirname, '..');

const ENABLE_COLOR = !NO_COLOR;
const RED = ENABLE_COLOR ? '\x1b[31m' : '';
const GREEN = ENABLE_COLOR ? '\x1b[32m' : '';
const YELLOW = ENABLE_COLOR ? '\x1b[33m' : '';
const RESET = ENABLE_COLOR ? '\x1b[0m' : '';

const idea = positional.join(' ');
if (!idea) {
  console.error(`${RED}Error: No idea provided.${RESET}`);
  console.log('Usage: node scripts/analyze.js [options] <idea>');
  console.log('Try --help for more information.');
  process.exit(1);
}

function analyzeIdea(ideaText) {
  // Simplified analysis engine
  const wordCount = ideaText.split(/\s+/).length;
  const charCount = ideaText.length;
  const hasNoun = /[A-Z][a-z]+/.test(ideaText);
  const hasVerb = /\b(create|build|make|develop|design|track|manage|analyze|automate|connect)\b/i.test(ideaText);
  const hasTarget = /\b(for|targeting|aimed at|focuses on)\b/i.test(ideaText);

  let score = 50;

  // Length scoring
  if (wordCount >= 5 && wordCount <= 30) score += 15;
  else if (wordCount > 30) score += 5;
  else score -= 10;

  // Structure scoring
  if (hasNoun) score += 10;
  if (hasVerb) score += 15;
  if (hasTarget) score += 10;

  // Clamp
  score = Math.max(0, Math.min(100, score));

  const recommendations = [];
  if (wordCount < 5) recommendations.push('Expand your idea with more detail (who, what, why)');
  if (!hasVerb) recommendations.push('Add an action verb describing what the idea does');
  if (!hasTarget) recommendations.push('Specify your target audience');
  if (charCount > 500) recommendations.push('Consider simplifying to focus on the core concept');

  return {
    idea: ideaText,
    score,
    wordCount,
    charCount,
    recommendations,
    timestamp: new Date().toISOString()
  };
}

console.log(`${YELLOW}📊 Vibeship IdeaRater - Analysis${RESET}\n`);
console.log(`Idea: "${idea}"`);
console.log(`Words: ${idea.split(/\s+/).length}, Characters: ${idea.length}\n`);

if (VERBOSE) {
  console.log(`${YELLOW}Analysis steps:${RESET}`);
  console.log('  1. Checking word count criteria');
  console.log('  2. Identifying structural elements (nouns, verbs, targets)');
  console.log('  3. Calculating composite score');
  console.log('  4. Generating recommendations\n');
}

const result = analyzeIdea(idea);

console.log(`${GREEN}Score: ${result.score}/100${RESET}`);
if (result.recommendations.length > 0) {
  console.log(`\n${YELLOW}Recommendations:${RESET}`);
  result.recommendations.forEach(r => console.log(`  • ${r}`));
} else {
  console.log(`\n${GREEN}✓ No recommendations - well-structured idea!${RESET}`);
}

// Write to output directory
if (OUTPUT_DIR) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const filename = `analysis-${Date.now()}.json`;
  const filepath = path.join(OUTPUT_DIR, filename);
  fs.writeFileSync(filepath, JSON.stringify(result, null, 2));
  console.log(`\n${YELLOW}Results saved to: ${filepath}${RESET}`);
}

if (JSON_OUTPUT) {
  console.log(JSON.stringify(result, null, 2));
}

console.log(`\n${'='.repeat(50)}`);
