import type { ChecklistLab } from './types.ts';

const lab: ChecklistLab = {
  id: 'build-your-lab', engine: 'checklist', title: 'Build it, isolate it, test it', minutes: 90,
  summary: 'Build a small practice lab on your own computer. If your computer cannot do it, the last item shows you what to use instead.',
  intro: 'You need about 40 GB of free disk space, and 8 GB of memory at least. 16 GB is more comfortable. Do one item at a time. It is fine to spread this over several evenings.',
  goals: [
    { id: 'hypervisor', text: 'Install a hypervisor', hints: ['VirtualBox is free and runs on Windows and Linux. On a Mac with an Apple chip, UTM is a good choice.', 'If virtual machines do not start, virtualisation may be switched off in the firmware settings.', 'Download it only from the official website, and check the published fingerprint, as you did two lessons ago.'] },
    { id: 'machine', text: 'Create a Linux virtual machine', hints: ['Ubuntu is a friendly first choice. Take the version marked LTS.', 'Give it 2 processors, 4 GB of memory, and 25 GB of disk.', 'Choose “skip unattended installation” if you want to see each step yourself.'] },
    { id: 'isolate', text: 'Put it on an internal network and prove that it is isolated', hints: ['Install updates first, while it still has the internet.', 'Then change its network adapter to “Internal Network”.', 'From inside the machine, `ping` a website. It must fail.'] },
    { id: 'snapshot', text: 'Take a snapshot, break something, and go back', hints: ['Give the snapshot a clear name, such as “clean, 20 January”.', 'Delete a file or change the wallpaper, then restore.', 'If the change is gone, your safety net works.'] },
    { id: 'notes', text: 'Write your build notes, or choose the browser-only path', hints: ['Draw the machines, the network, and the wall around them.', 'Write what went wrong too. That is the part people want to read.', 'No suitable computer? Write one page on which labs you will do in the browser.'] },
  ],
  items: [
    { goal: 'hypervisor', steps: ['Open the official website: virtualbox.org, or mac.getutm.app for a Mac with an Apple chip.', 'Download the installer and compare its SHA-256 fingerprint with the one on the site.', 'Install it and start it once.'], done: 'It starts' },
    { goal: 'machine', steps: ['Download Ubuntu LTS from ubuntu.com and check its fingerprint.', 'Create a new virtual machine and choose the downloaded file as its disk.', 'Install the system. Choose a password you do not use anywhere else.', 'Sign in, open a terminal, and type `uname -a`. You have seen the answer before.'], done: 'I can sign in' },
    { goal: 'isolate', steps: ['Install all updates while the machine still has the internet.', 'Shut it down. In its network settings, choose “Internal Network”.', 'Start it and try to open a website. It must fail.', 'Try to reach your home router. This must fail too.'], done: 'Both tests failed, as they should' },
    { goal: 'snapshot', steps: ['Take a snapshot with today’s date in its name.', 'Change something you can see, such as deleting a file on the desktop.', 'Restore the snapshot and check that the file is back.'], done: 'The file came back' },
    { goal: 'notes', steps: ['Draw your lab: your computer, the machines, the internal network.', 'Write down each setting you changed, and why.', 'Add one thing that went wrong and how you solved it.', 'Paste the text into the portfolio page of this course.', 'If you cannot run virtual machines: every module here has browser labs, and PortSwigger Web Security Academy and OverTheWire are free places to practise more.'], done: 'My notes are written' },
  ],
  debrief: 'You now have a place where mistakes are free. A home lab with honest notes is also something employers like to see, because it shows that you build things to understand them.',
};

export default lab;
