'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import { getTasks } from '../fetchers/helper'
import { TaskResult, Work, ClaimCategories } from '@/constants/types'
import { Heading } from '@/components/ui/heading'
import { Separator } from '@/components/ui/separator'
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge" // Importing Badge for red icon
import { createDateFromYYYYMMDD } from '@/functions/dates'

const parseKeyName = (key: string): string => {
    return key.split(/(?=[A-Z])/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

const categoryTitles: Record<ClaimCategories, string> = {
    demographicInfo: "Demographic Information",
    claimInfo: "Claim Information",
    providerInfo: "Provider Information",
    payerInfo: "Payer Information"
}

export default function Page() {
    const initialTasks = getTasks()
    const [tasks, setTasks] = useState<TaskResult[]>(initialTasks)
    const [formData, setFormData] = useState<Record<string, Record<ClaimCategories, Record<string, any>>>>({})
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
    const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null)
    const [selectedCategory, setSelectedCategory] = useState<ClaimCategories | null>(null)

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, claimId: string, category: ClaimCategories, key: string) => {
        setFormData(prev => ({
            ...prev,
            [claimId]: {
                ...prev[claimId],
                [category]: {
                    ...prev[claimId]?.[category],
                    [key]: e.target.value
                }
            }
        }))
    }

    const hasChanges = (claimId: string, category: ClaimCategories) => {
        const task = tasks.find(t => t.claimId === claimId)
        const work = task?.providerResponsibility.find(w => w.category === category)
        const initialData = work?.toWork || {}
        const currentData = formData[claimId]?.[category] || {}
        return JSON.stringify(initialData) !== JSON.stringify(currentData)
    }

    const handleUpdate = (claimId: string, category: ClaimCategories) => {
        setSelectedClaimId(claimId)
        setSelectedCategory(category)
        setIsUpdateModalOpen(true)
    }

    const handleConfirm = (claimId: string, category: ClaimCategories) => {
        setSelectedClaimId(claimId)
        setSelectedCategory(category)
        setIsConfirmModalOpen(true)
    }

    const removeTask = (claimId: string, category: ClaimCategories, action: string) => {
        setTasks(prevTasks =>
            prevTasks.map(task =>
                task.claimId === claimId
                    ? {
                        ...task,
                        providerResponsibility: task.providerResponsibility.filter(
                            work => work.category !== category
                        )
                    }
                    : task
            ).filter(task => task.providerResponsibility.length > 0)
        )
        toast(
            <div>
                <span>Claim {claimId} - {categoryTitles[category]} was {action} successfully.</span>
                <Button variant="link" onClick={() => undoRemove(claimId, category)}>Undo</Button>
            </div>
        )
    }

    const submitUpdate = () => {
        if (selectedClaimId && selectedCategory) {
            console.log('Submitted data for task', selectedClaimId, selectedCategory, ':', formData[selectedClaimId]?.[selectedCategory])
            removeTask(selectedClaimId, selectedCategory, 'updated')
        }
        setIsUpdateModalOpen(false)
    }

    const submitConfirm = () => {
        if (selectedClaimId && selectedCategory) {
            const task = tasks.find(t => t.claimId === selectedClaimId)
            const work = task?.providerResponsibility.find(w => w.category === selectedCategory)
            console.log('Confirmed data for task', selectedClaimId, selectedCategory, ':', work?.toWork)
            removeTask(selectedClaimId, selectedCategory, 'appealed')
        }
        setIsConfirmModalOpen(false)
    }

    const undoRemove = (claimId: string, category: ClaimCategories) => {
        const originalTask = initialTasks.find(task => task.claimId === claimId)
        if (originalTask) {
            setTasks(prevTasks => {
                const existingTask = prevTasks.find(task => task.claimId === claimId)
                if (existingTask) {
                    return prevTasks.map(task =>
                        task.claimId === claimId
                            ? {
                                ...task,
                                providerResponsibility: [
                                    ...task.providerResponsibility,
                                    ...originalTask.providerResponsibility.filter(work => work.category === category)
                                ]
                            }
                            : task
                    )
                } else {
                    return [...prevTasks, originalTask]
                }
            })
        }
    }

    const getCategoryClaimCount = (category: ClaimCategories): number => {
        return tasks.reduce((count, task) => {
            return count + task.providerResponsibility.filter(work => work.category === category).length
        }, 0)
    }

    return (
        <div className="container mx-auto p-4 min-h-screen overflow-y-scroll">
            <div className="p-6">
                <div className='pb-4'>
                    <Heading title='Work Denials' description='View and correct claims that need more information' />
                    <Separator className='mt-2' />
                </div>
                <Accordion type="single" collapsible className="w-full">
                    {Object.keys(categoryTitles)
                        .filter(category => getCategoryClaimCount(category as ClaimCategories) > 0)
                        .map((category) => (
                            <AccordionItem key={category} value={category}>
                                <AccordionTrigger className="flex items-center">
                                    <div className="flex-grow text-left">{categoryTitles[category as ClaimCategories]}</div>
                                    <div className="mx-2 no-underline">
                                        <Badge variant="destructive" className="no-underline">{getCategoryClaimCount(category as ClaimCategories)}</Badge>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                    {tasks.map(task =>
                                        task.providerResponsibility
                                            .filter(work => work.category === category)
                                            .map((work, index) => (
                                                <Card key={`${task.claimId}-${category}-${index}`} className="w-full mx-auto shadow-lg my-4">
                                                    <CardHeader>
                                                        <CardTitle>Claim: {task.claimId}</CardTitle>
                                                        <CardDescription className='pt-1'>Name on file: {task.patientName}</CardDescription>
                                                        <CardDescription>DOS: {createDateFromYYYYMMDD(task.serviceDate.toString()).toLocaleDateString()}</CardDescription>
                                                    </CardHeader>
                                                    <div className='px-6'> 
                                                        Willow could not resolve the following information:
                                                    </div>
                                                    <CardContent>
                                                        <form onSubmit={(e) => e.preventDefault()}>
                                                            {Object.entries(work.toWork).map(([key, value]) => (
                                                                <div key={key} className="mb-4">
                                                                    <Label htmlFor={`${task.claimId}-${category}-${key}`} className="text-lg font-medium">
                                                                        {parseKeyName(key)}
                                                                    </Label>
                                                                    <Input
                                                                        id={`${task.claimId}-${category}-${key}`}
                                                                        name={key}
                                                                        value={formData[task.claimId]?.[work.category]?.[key] || value || ''}
                                                                        onChange={(e) => handleInputChange(e, task.claimId, work.category, key)}
                                                                        placeholder={`Enter ${parseKeyName(key)}`}
                                                                    />
                                                                </div>
                                                            ))}
                                                        </form>
                                                    </CardContent>
                                                    <CardFooter className="flex justify-between">
                                                        <Button
                                                            onClick={() => handleUpdate(task.claimId, work.category)}
                                                            disabled={!hasChanges(task.claimId, work.category)}
                                                        >
                                                            Update Information
                                                        </Button>
                                                        <Button
                                                            onClick={() => handleConfirm(task.claimId, work.category)}
                                                            variant="outline"
                                                        >
                                                            Information is Correct
                                                        </Button>
                                                    </CardFooter>
                                                </Card>
                                            ))
                                    )}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                </Accordion>
            </div>

            <Dialog open={isUpdateModalOpen} onOpenChange={setIsUpdateModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm Update</DialogTitle>
                        <DialogDescription>
                            Review and confirm the information you want to update for Claim {selectedClaimId}:
                        </DialogDescription>
                    </DialogHeader>
                    <div className="mt-4 space-y-2">
                        {selectedClaimId && selectedCategory &&
                            Object.entries(formData[selectedClaimId]?.[selectedCategory] || {}).map(([key, value]) => (
                                <div key={key} className="flex justify-between">
                                    <span className="font-medium">{parseKeyName(key)}:</span>
                                    <span>{typeof value === "string" ? value : JSON.stringify(value)}</span>
                                </div>
                            ))
                        }
                    </div>
                    <DialogFooter>
                        <Button onClick={() => setIsUpdateModalOpen(false)} variant="outline">Cancel</Button>
                        <Button onClick={submitUpdate}>Confirm and Resubmit</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isConfirmModalOpen} onOpenChange={setIsConfirmModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm Appeal</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to appeal {selectedCategory && categoryTitles[selectedCategory]} for Claim {selectedClaimId}? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button onClick={() => setIsConfirmModalOpen(false)} variant="outline">Cancel</Button>
                        <Button onClick={submitConfirm}>Confirm Appeal</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
