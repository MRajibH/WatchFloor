import type { PythonLab } from './types.ts';

const lab: PythonLab = {
  id: 'status-line', engine: 'python', title: 'One line for the night shift', minutes: 30,
  summary: 'Every evening, somebody types the same sentence with other numbers. Let a program calculate the numbers and write the sentence.',
  intro: 'The facts of the case are already there, as variables. Change only the three lines that are marked. Press Run after each step, and read what the output says, even if it is an error.',
  files: () => ({}),
  goals: [
    { id: 'minutes', text: 'Calculate how many minutes the laptop was open, and store it in `minutes`', hints: ['Turn both times into minutes since midnight, and take the difference.', 'An hour has 60 minutes, so the end is end_hour * 60 + end_minute.', 'minutes = (end_hour * 60 + end_minute) - (start_hour * 60 + start_minute)'] },
    { id: 'cases', text: 'Make a number out of the text `open_cases`, add 1, and store it in `cases_now`', hints: ['"3" + 1 gives an error, because one is text and the other is a number.', 'int() makes a whole number out of text.', 'cases_now = int(open_cases) + 1'] },
    { id: 'line', text: 'Build the sentence `LF-WS-019 was open for 16 minutes. Cases now: 4.` from your variables, and print it', hints: ['An f-string fills in variables: f"Hello {name}".', 'Put device, minutes, and cases_now into curly brackets at the right places.', 'line = f"{device} was open for {minutes} minutes. Cases now: {cases_now}."'] },
  ],
  starter: `# What we know about the case
device = "LF-WS-019"
start_hour = 10
start_minute = 42
end_hour = 10
end_minute = 58
open_cases = "3"  # this comes from a form, so it is text

# Step 1: calculate the minutes. Do not type 16, let Python do the work.
minutes = 0

# Step 2: one more case was opened today
cases_now = open_cases

# Step 3: build the sentence from the variables
line = "..."

print(line)
`,
  check: `
import contextlib, io
_s = {"__name__": "check"}
with contextlib.redirect_stdout(io.StringIO()):
    try:
        exec(_code.replace("end_hour = 10", "end_hour = 11").replace("end_minute = 58", "end_minute = 5").replace('open_cases = "3"', 'open_cases = "11"'), _s)
    except Exception:
        pass
{
    "minutes": globals().get("minutes") == 16 and _s.get("minutes") == 23,
    "cases": globals().get("cases_now") == 4 and _s.get("cases_now") == 12,
    "line": "LF-WS-019 was open for 16 minutes. Cases now: 4." in _output and "LF-WS-019 was open for 23 minutes. Cases now: 12." in str(_s.get("line")),
}
`,
  solution: `device = "LF-WS-019"
start_hour = 10
start_minute = 42
end_hour = 10
end_minute = 58
open_cases = "3"

minutes = (end_hour * 60 + end_minute) - (start_hour * 60 + start_minute)
cases_now = int(open_cases) + 1
line = f"{device} was open for {minutes} minutes. Cases now: {cases_now}."

print(line)
`,
  debrief: 'Tomorrow you change the facts at the top, and the sentence is right again, without any mental arithmetic at the end of a long day. That is the point of a program: you solve the problem once. You also met the most common mistake of beginners, and of professionals: text that looks like a number.',
};

export default lab;
