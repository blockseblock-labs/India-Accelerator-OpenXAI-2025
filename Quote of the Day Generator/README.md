nix run
## Quote of the Day Generator

A Next.js + Ollama app that generates daily motivational or inspiring quotes. Quotes can be random or personalized based on user mood, using text generation AI.

## Modification Steps

1. Replace all instances of "Quote of the Day Generator" with your preferred project name if needed. This should be unique, as no apps with the same name can be run on a single Xnode.
2. Pick your Ollama model from https://ollama.com/library and enter its identifier in [ollama-model.txt](./ollama-model.txt).
3. Build your Next.js app.
4. Once your app is ready for deployment and runs using `nix run`, push to GitHub and copy your GitHub URL (e.g. https://github.com/Openmesh-Network/Quote-of-the-Day-Generator).

## Commands (in root folder)

```
sudo launchctl unload /Library/LaunchDaemons/org.nixos.nix-daemon.plist
sudo rm -rf /nix/var/nix/daemon-socket/socket
sudo launchctl load /Library/LaunchDaemons/org.nixos.nix-daemon.plist

nix run
```

## Commands (in nextjs-app)

```
npm i
npm run dev
npm run build
npm run start
```
