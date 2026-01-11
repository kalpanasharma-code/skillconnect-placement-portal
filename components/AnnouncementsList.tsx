"use client"

import { useAnnouncements } from "@/lib/api-client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Megaphone, Calendar, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { deleteAnnouncement } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"

interface AnnouncementsListProps {
    isAdmin?: boolean
}

export function AnnouncementsList({ isAdmin }: AnnouncementsListProps) {
    const { announcements, isLoading, mutate } = useAnnouncements()
    const { toast } = useToast()

    const handleDelete = async (id: string) => {
        try {
            await deleteAnnouncement(id)
            toast({ title: "Deleted", description: "Announcement removed successfully" })
            mutate()
        } catch (err) {
            toast({ title: "Error", description: "Failed to delete", variant: "destructive" })
        }
    }

    if (isLoading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-24 w-full rounded-xl" />
                ))}
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {announcements.length === 0 ? (
                <Card className="border-dashed border-white/10 bg-transparent py-8">
                    <CardContent className="flex flex-col items-center justify-center text-center">
                        <Megaphone className="h-8 w-8 text-muted-foreground opacity-20 mb-2" />
                        <p className="text-muted-foreground text-sm">No announcements yet.</p>
                    </CardContent>
                </Card>
            ) : (
                announcements.map((ann: any) => (
                    <Card key={ann._id} className="border-white/10 bg-card/30 overflow-hidden group">
                        <CardHeader className="p-4 pb-2 flex flex-row items-start justify-between">
                            <div className="flex gap-2 items-center">
                                <Badge
                                    variant="outline"
                                    className={`text-[10px] ${ann.category === "Urgent"
                                            ? "bg-red-500/10 text-red-500 border-red-500/20"
                                            : ann.category === "Placement"
                                                ? "bg-primary/10 text-primary border-primary/20"
                                                : "bg-white/5 text-muted-foreground border-white/10"
                                        }`}
                                >
                                    {ann.category}
                                </Badge>
                                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {new Date(ann.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                            {isAdmin && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                    onClick={() => handleDelete(ann._id)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            )}
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            <h4 className="font-bold text-sm mb-1">{ann.title}</h4>
                            <p className="text-xs text-muted-foreground line-clamp-2">{ann.content}</p>
                            <div className="mt-2 text-[10px] text-muted-foreground italic">
                                - {ann.postedBy?.name || "Admin"}
                            </div>
                        </CardContent>
                    </Card>
                ))
            )}
        </div>
    )
}
