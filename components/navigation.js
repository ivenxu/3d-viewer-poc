import { Button } from "@/components/ui/button"

export function Navigation() {
  return (
    <nav className="border-b bg-background">
      <div className="flex h-16 items-center px-4">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-semibold">3D Viewer</h1>
        </div>
        <div className="ml-auto flex items-center space-x-2">
          <Button variant="ghost" size="sm">
            Home
          </Button>
          <Button variant="ghost" size="sm">
            Gallery
          </Button>
          <Button variant="ghost" size="sm">
            About
          </Button>
        </div>
      </div>
    </nav>
  )
}
