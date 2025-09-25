import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator
  } from '@/components/ui/breadcrumb';
  import { Slash } from 'lucide-react';
  import { Fragment } from 'react';
  
  type BreadcrumbItemProps = {
    title: string;
    link: string;
  };
  
  export function Breadcrumbs({ items }: { items: BreadcrumbItemProps[] }) {

    // This is to limit the number of breadcrumbs to 2, as the last one is dynamic!! This is for administrative purposes to blurring the names out.
    const limitedItems = items.slice(0, 4);

    return (
      <Breadcrumb>
        <BreadcrumbList>
          {limitedItems.map((item, index) => (
            <Fragment key={item.title}>
              {index !== items.length - 1 && (
                <BreadcrumbItem>
                  <BreadcrumbLink href={item.link}>{item.title}</BreadcrumbLink>
                </BreadcrumbItem>
              )}
              {index < items.length - 1 && (
                <BreadcrumbSeparator>
                  <Slash />
                </BreadcrumbSeparator>
              )}
              {index === items.length - 1 && (
                <BreadcrumbPage>{item.title}</BreadcrumbPage>
              )}
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
    );
  }