
npx create-next-app@latest .
tree ./ -I 'node_modules' > struct.txt
prettier --write --print-width 80 file

# shadcn
npx shadcn@latest init
npx shadcn@latest add avatar

# supabase


# most used
cat /mnt/c/Users/winusr4/AppData/Roaming/Code/User/settings.json

grep -rl \
  --exclude-dir=node_modules \
  --exclude-dir=.next \
  "process.env.EULER_STREAM_API_KEY" .

rm -rf .next && npm run dev
npx tsx --env-file=.env src/lib/euler.ts

node --env-file=.env --import=tsx scripts/delete-user.ts


find src/components/dashboard/editor/ src/components/dashboard/widgets -type f -exec sh -c '
  echo "- $(basename "$1")"
  fold -w 100 "$1"
  echo
' _ {} \; > dump.txt
