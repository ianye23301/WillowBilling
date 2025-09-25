import React from 'react'
import DenialsByCategory from './components/denialsByCategory'
import { CardHeader, Card, CardTitle } from '@/components/ui/card'
import DenialsByMonth from './components/denialsByMonth'
import { Heading } from '@/components/ui/heading'
import { Separator } from '@/components/ui/separator'
import TasksCard from './components/tasksCard'


const page = () => {
    return (
        <div className=''>
            <div className='p-6 pb-4'>
                <Heading title='Denials' description='Manage Willow Denials' />
                <Separator className='mt-2' />
            </div>

            <div className='mx-3 p-5'>
                <Card className='my-4 px-3 pb-5'>
                    <CardTitle className='py-8 px-3'>Your tasks</CardTitle>
                    <TasksCard/>
                </Card>
                <Card className='my-4 px-3 pb-5'>
                    <CardTitle className='py-8 px-3'>Denials in Progress</CardTitle>
                    <DenialsByCategory />
                </Card>
                <Card className='px-3 pb-5'>
                    <CardTitle className='py-8 px-3'>Denials by Month</CardTitle>
                    <DenialsByMonth />
                </Card>
                
            </div>
        </div>
    )
}

export default page
